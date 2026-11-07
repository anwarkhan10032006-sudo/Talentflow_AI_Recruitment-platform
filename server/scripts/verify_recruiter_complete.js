/**
 * verify_recruiter_complete.js
 * Comprehensive end-to-end verification script for TALENTFLOW Part 6: Recruiter Portal.
 */
const http = require('http');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const { generateToken } = require('./config/jwt');
const mongoose = require('mongoose');
const User = require('./models/User');

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(body);
        } catch (_) {}
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: json,
          rawBody: body,
        });
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runVerification() {
  console.log('===============================================================');
  console.log('TALENTFLOW PART 6: COMPLETE RECRUITER PORTAL VERIFICATION SUITE');
  console.log('===============================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Recruiter Login
    console.log('--- 1. Authentication & Authorization ---');
    const recruiterLoginRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        email: 'recruiter@talentflow.ai',
        password: 'Password123',
      }
    );

    assert(
      recruiterLoginRes.status === 200 && recruiterLoginRes.data?.token,
      'Recruiter successfully logged in and received JWT token.'
    );

    const recruiterToken = recruiterLoginRes.data?.token;
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${recruiterToken}`,
    };

    // Connect to mongoose briefly to get existing candidate user
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/talentflow');
    const candidateUser = (await User.findOne({ email: 'anwarkhan1003206@gmail.com' })) ||
                          (await User.findOne({ roles: 'candidate' }));
    const candidateToken = generateToken({
      id: candidateUser._id.toString(),
      email: candidateUser.email,
      role: 'candidate',
    });

    // RBAC: Verify Candidate cannot access Recruiter endpoint (403 Forbidden)
    const unauthorizedRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/recruiter/overview',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${candidateToken}`,
      },
    });

    assert(
      unauthorizedRes.status === 403,
      'RBAC Enforcement: Candidate token receives HTTP 403 Forbidden on recruiter route.'
    );

    // 2. Overview Endpoint (Phase 6.1)
    console.log('\n--- 2. Recruiter Overview Metrics ---');
    const overviewRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/recruiter/overview',
      method: 'GET',
      headers: authHeaders,
    });

    assert(
      overviewRes.status === 200 && overviewRes.data?.success,
      'GET /api/recruiter/overview returns HTTP 200.'
    );
    assert(
      typeof overviewRes.data?.stats?.totalApplicants === 'number',
      `Calculated live stats: Total Apps = ${overviewRes.data?.stats?.totalApplicants}, Active Positions = ${overviewRes.data?.stats?.activePositions}.`
    );
    assert(
      Array.isArray(overviewRes.data?.funnel?.stages) && overviewRes.data.funnel.stages.length >= 6,
      'Recruiter hiring funnel returns stage conversion metrics.'
    );

    // 3. Candidates Directory & Dossier (Phase 6.2)
    console.log('\n--- 3. Candidate Directory & Evaluation Dossier ---');
    const candidatesRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/recruiter/candidates',
      method: 'GET',
      headers: authHeaders,
    });

    assert(
      candidatesRes.status === 200 && Array.isArray(candidatesRes.data?.candidates),
      `GET /api/recruiter/candidates returns list with ${candidatesRes.data?.candidates?.length || 0} candidate applications.`
    );

    let sampleAppId = null;
    let sampleAppId2 = null;
    if (candidatesRes.data?.candidates?.length > 0) {
      sampleAppId = candidatesRes.data.candidates[0]._id;
      if (candidatesRes.data.candidates.length > 1) {
        sampleAppId2 = candidatesRes.data.candidates[1]._id;
      }

      // Dossier
      const dossierRes = await request({
        hostname: 'localhost',
        port: 5000,
        path: `/api/recruiter/candidates/${sampleAppId}`,
        method: 'GET',
        headers: authHeaders,
      });

      assert(
        dossierRes.status === 200 && dossierRes.data?.candidate,
        `GET /api/recruiter/candidates/:id returns full dossier for candidate "${dossierRes.data?.candidate?.fullName}".`
      );
      assert(
        typeof dossierRes.data?.application?.matchScore === 'number',
        `ATS match score evidenced in dossier: ${dossierRes.data?.application?.matchScore}%.`
      );

      // Private Notes
      const noteRes = await request(
        {
          hostname: 'localhost',
          port: 5000,
          path: `/api/recruiter/applications/${sampleAppId}/notes`,
          method: 'POST',
          headers: authHeaders,
        },
        {
          content: 'Test recruiter private evaluation note from automated verification suite.',
        }
      );

      const notesArr = noteRes.data?.notes || [];
      const createdNote = notesArr[notesArr.length - 1];

      assert(
        noteRes.status === 201 && createdNote?._id,
        'POST /api/recruiter/applications/:id/notes successfully added private note.'
      );

      if (createdNote?._id) {
        // Delete note
        const deleteNoteRes = await request({
          hostname: 'localhost',
          port: 5000,
          path: `/api/recruiter/applications/${sampleAppId}/notes/${createdNote._id}`,
          method: 'DELETE',
          headers: authHeaders,
        });

        assert(
          deleteNoteRes.status === 200,
          'DELETE /api/recruiter/applications/:id/notes/:noteId successfully cleaned up note.'
        );
      }

      // Candidate Comparison (requires 2 candidates)
      if (sampleAppId2) {
        const compareRes = await request(
          {
            hostname: 'localhost',
            port: 5000,
            path: '/api/recruiter/candidates/compare',
            method: 'POST',
            headers: authHeaders,
          },
          {
            applicationIds: [sampleAppId, sampleAppId2],
          }
        );

        assert(
          compareRes.status === 200 && Array.isArray(compareRes.data?.comparison) && compareRes.data.comparison.length === 2,
          'POST /api/recruiter/candidates/compare returns side-by-side comparison for 2 candidates.'
        );
      }
    }

    // 4. Jobs & Pipeline Management (Phase 6.3)
    console.log('\n--- 4. Job Requisitions & Pipeline Management ---');
    const jobsRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/recruiter/jobs',
      method: 'GET',
      headers: authHeaders,
    });

    assert(
      jobsRes.status === 200 && Array.isArray(jobsRes.data?.jobs),
      `GET /api/recruiter/jobs returns ${jobsRes.data?.jobs?.length || 0} organization positions.`
    );

    const firstJob = jobsRes.data?.jobs?.[0];
    if (firstJob) {
      // Pipeline Kanban
      const jobPipelineRes = await request({
        hostname: 'localhost',
        port: 5000,
        path: `/api/recruiter/jobs/${firstJob._id}`,
        method: 'GET',
        headers: authHeaders,
      });

      assert(
        jobPipelineRes.status === 200 && jobPipelineRes.data?.pipeline,
        `GET /api/recruiter/jobs/:id returns Kanban pipeline buckets (Applied: ${jobPipelineRes.data?.pipeline?.Applied?.length || 0}).`
      );

      // Status Toggle
      const pauseRes = await request(
        {
          hostname: 'localhost',
          port: 5000,
          path: `/api/recruiter/jobs/${firstJob._id}/status`,
          method: 'PATCH',
          headers: authHeaders,
        },
        { status: 'Paused' }
      );

      assert(
        pauseRes.status === 200 && pauseRes.data?.job?.status === 'Paused',
        'PATCH /api/recruiter/jobs/:id/status successfully toggled job status to Paused.'
      );

      // Restore to Active
      await request(
        {
          hostname: 'localhost',
          port: 5000,
          path: `/api/recruiter/jobs/${firstJob._id}/status`,
          method: 'PATCH',
          headers: authHeaders,
        },
        { status: 'Active' }
      );
    }

    // 5. Interviews & Evaluation Feedback (Phase 6.5)
    console.log('\n--- 5. Interview Scheduling & Conflict Detection ---');
    const interviewsRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/recruiter/interviews',
      method: 'GET',
      headers: authHeaders,
    });

    assert(
      interviewsRes.status === 200 && interviewsRes.data?.stats,
      `GET /api/recruiter/interviews returns stats (Upcoming: ${interviewsRes.data?.stats?.upcoming}).`
    );

    if (sampleAppId) {
      // Unique date & time to avoid conflict with prior tests
      const testHour = Math.floor(Math.random() * 8) + 1;
      const testStartTime = `0${testHour}:15 PM`;
      const testEndTime = `0${testHour}:45 PM`;
      const scheduleDate = new Date(Date.now() + (Math.floor(Math.random() * 5) + 3) * 86400000).toISOString().slice(0, 10);

      const scheduleRes = await request(
        {
          hostname: 'localhost',
          port: 5000,
          path: '/api/recruiter/interviews',
          method: 'POST',
          headers: authHeaders,
        },
        {
          applicationId: sampleAppId,
          round: `Verification Round: System Architecture #${Date.now().toString().slice(-4)}`,
          interviewType: 'Technical',
          date: scheduleDate,
          startTime: testStartTime,
          endTime: testEndTime,
          timezone: 'Asia/Kolkata',
          interviewer: {
            name: 'Principal Engineer',
            email: 'recruiter@talentflow.ai',
          },
          meetingLink: 'https://meet.talentflow.ai/verify-room',
          instructions: 'Bring your laptop and code sample.',
        }
      );

      assert(
        scheduleRes.status === 201 && scheduleRes.data?.interview?._id,
        `POST /api/recruiter/interviews successfully scheduled interview round for ${testStartTime}.`
      );

      const createdInterviewId = scheduleRes.data?.interview?._id;

      // Test Conflict Detection (Same interviewer booked at same date and start time)
      const conflictRes = await request(
        {
          hostname: 'localhost',
          port: 5000,
          path: '/api/recruiter/interviews',
          method: 'POST',
          headers: authHeaders,
        },
        {
          applicationId: sampleAppId,
          round: 'Conflicting Round Attempt',
          interviewType: 'Technical',
          date: scheduleDate,
          startTime: testStartTime,
          endTime: testEndTime,
          interviewer: {
            name: 'Principal Engineer',
            email: 'recruiter@talentflow.ai',
          },
        }
      );

      assert(
        conflictRes.status === 409,
        'Conflict Detection: Attempting double-booking on same interviewer returns HTTP 409 Conflict.'
      );

      // Submit Scorecard Feedback
      if (createdInterviewId) {
        const feedbackRes = await request(
          {
            hostname: 'localhost',
            port: 5000,
            path: `/api/recruiter/interviews/${createdInterviewId}/feedback`,
            method: 'POST',
            headers: authHeaders,
          },
          {
            technicalKnowledge: 5,
            problemSolving: 5,
            communication: 4,
            practicalSkills: 5,
            overallScore: 92,
            strengths: 'Excellent system architecture and scalable design practices.',
            areasForImprovement: 'None observed.',
            comments: 'High recommendation for hire.',
            recommendation: 'Proceed',
          }
        );

        assert(
          feedbackRes.status === 200 && feedbackRes.data?.evaluation?.recommendation === 'Proceed',
          'POST /api/recruiter/interviews/:id/feedback successfully recorded evaluation scorecard.'
        );
      }
    }

    // 6. Reports & CSV Export (Phase 6.6)
    console.log('\n--- 6. Recruitment Analytics & CSV Export ---');
    const reportsRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/recruiter/reports',
      method: 'GET',
      headers: authHeaders,
    });

    assert(
      reportsRes.status === 200 && reportsRes.data?.summary,
      `GET /api/recruiter/reports returns summary (Avg ATS: ${reportsRes.data?.summary?.averageAtsScore}%, Time-to-Hire: ${reportsRes.data?.summary?.averageDaysToHire} days).`
    );

    const csvRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/recruiter/reports/export/csv',
      method: 'GET',
      headers: authHeaders,
    });

    assert(
      csvRes.status === 200 && csvRes.headers['content-type']?.includes('text/csv'),
      'GET /api/recruiter/reports/export/csv returns valid downloadable text/csv stream.'
    );
    assert(
      csvRes.rawBody.includes('Application ID,Candidate Name,Email'),
      'CSV contains correct structured header schema.'
    );

    // 7. Organization & Invitations (Phase 6.7)
    console.log('\n--- 7. Organization, Invitations & Teams ---');
    const orgRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/recruiter/organization',
      method: 'GET',
      headers: authHeaders,
    });

    assert(
      orgRes.status === 200 && orgRes.data?.organization?.name,
      `GET /api/recruiter/organization returns workspace "${orgRes.data?.organization?.name}".`
    );

    // Invite Employee
    const inviteEmail = `test.employee.${Date.now()}@talentflow.ai`;
    const inviteRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/recruiter/organization/invitations',
        method: 'POST',
        headers: authHeaders,
      },
      {
        email: inviteEmail,
        fullName: 'Test Colleague',
        department: 'Engineering',
        designation: 'Backend Architect',
        role: 'member',
      }
    );

    assert(
      inviteRes.status === 201 && inviteRes.data?.invitation?.invitationLink,
      `POST /api/recruiter/organization/invitations generated secure cryptographic link: ${inviteRes.data?.invitation?.invitationLink}.`
    );

    const inviteId = inviteRes.data?.invitation?.id;
    if (inviteId) {
      const revokeRes = await request({
        hostname: 'localhost',
        port: 5000,
        path: `/api/recruiter/organization/invitations/${inviteId}`,
        method: 'DELETE',
        headers: authHeaders,
      });

      assert(
        revokeRes.status === 200,
        'DELETE /api/recruiter/organization/invitations/:id successfully revoked invitation.'
      );
    }

    // 8. Candidate Portal Backward Compatibility
    console.log('\n--- 8. Candidate Portal Backward Compatibility ---');
    const candidateProfileRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/candidate/profile',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${candidateToken}`,
      },
    });

    assert(
      candidateProfileRes.status === 200 && candidateProfileRes.data?.profile?.email === candidateUser.email,
      `Candidate profile and session remain intact (${candidateUser.email}).`
    );

    const candidateAppsRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/applications/my',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${candidateToken}`,
      },
    });

    assert(
      candidateAppsRes.status === 200 && Array.isArray(candidateAppsRes.data?.applications) && candidateAppsRes.data.applications.length > 0,
      `Candidate application tracker is intact with ${candidateAppsRes.data?.applications?.length || 0} active applications.`
    );

    console.log('\n===============================================================');
    console.log(`VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('===============================================================');

    mongoose.disconnect();
    if (failed === 0) {
      console.log('ALL RECRUITER PORTAL ENDPOINTS AND REGRESSION CHECKS PASSED PERFECTLY!');
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (err) {
    console.error('Unexpected error during verification:', err);
    mongoose.disconnect();
    process.exit(1);
  }
}

runVerification();
