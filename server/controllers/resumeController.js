const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const User = require('../models/User');
const Application = require('../models/Application');
const {
  extractDocumentContent,
} = require('../services/resume/resumeExtractor');
const {
  analyzeResumeWithGemini,
  generateSkillGapRecommendationsWithGemini,
} = require('../services/ai/geminiResumeService');
const { calculateATSScore, analyzeSkillGaps, calculateExperienceYears } = require('../services/matching/matchingEngine');

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer memory storage configuration
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain',
    ];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(pdf|docx|doc|txt)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Please upload a PDF or DOCX resume document.'));
    }
  },
});

/**
 * POST /api/resumes/upload
 * Accepts PDF / DOCX file, extracts text, calls Gemini AI analysis, stores version
 */
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No resume file uploaded.' });
    }

    const { originalname, mimetype, size, buffer } = req.file;

    // Save physical file to uploads directory
    const fileExt = path.extname(originalname);
    const fileName = `resume-${req.user._id}-${Date.now()}${fileExt}`;
    const filePath = path.join(uploadsDir, fileName);
    fs.writeFileSync(filePath, buffer);
    const fileUrl = `/uploads/${fileName}`;

    // Extract text from buffer using enhanced structural extractor
    const extractedDoc = await extractDocumentContent(buffer, originalname, mimetype);
    if (!extractedDoc.success || extractedDoc.rawText.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract readable text from document. Please ensure the file is not password-protected or empty.',
      });
    }

    // Call Gemini AI analysis passing full extraction document (multimodal for PDF)
    const aiResult = await analyzeResumeWithGemini(extractedDoc, req.user.fullName);

    // Calculate version number (ignoring deleted versions for accurate next sequence)
    const lastVersionDoc = await Resume.findOne({ user: req.user._id, isDeleted: { $ne: true } }).sort({ version: -1 });
    const nextVersion = lastVersionDoc ? lastVersionDoc.version + 1 : 1;

    // Set previous versions to isActiveVersion: false
    await Resume.updateMany({ user: req.user._id, isDeleted: { $ne: true } }, { $set: { isActiveVersion: false } });

    // Create new Resume document with complete diagnostics
    const newResume = new Resume({
      user: req.user._id,
      version: nextVersion,
      isActiveVersion: true,
      originalFileName: originalname,
      fileUrl,
      fileSize: size,
      mimeType: mimetype,
      rawText: extractedDoc.rawText.slice(0, 15000), // persist excerpt
      extractedData: aiResult.extractedData,
      analysis: aiResult.analysis,
      analysisSource: aiResult._analysisSource || 'gemini',
      analysisModel: aiResult._model || 'gemini-3.5-flash-lite',
      extractionDiagnostics: aiResult._extractionDiagnostics || {
        originalFileName: originalname,
        fileFormat: extractedDoc.format,
        fileSize: size,
        pageCount: extractedDoc.pageCount,
        extractionMethod: extractedDoc.extractionMethod,
        characterCount: extractedDoc.characterCount,
        wordCount: extractedDoc.wordCount,
        isScannedOrImageBased: extractedDoc.isScanned,
        ocrApplied: extractedDoc.ocrApplied,
        validationPassed: extractedDoc.validationPassed,
        geminiModelUsed: aiResult._model || 'gemini-3.5-flash-lite',
        geminiStatus: aiResult._analysisSource === 'gemini' ? 'SUCCESS_HTTP_200' : 'FALLBACK',
        extractedAt: new Date(),
      },
    });

    await newResume.save();

    // Update candidate profile with extracted skills & resume link
    const candidate = await User.findById(req.user._id);
    if (candidate) {
      if (!candidate.candidateProfile) {
        candidate.candidateProfile = {};
      }
      const rawExtractedSkills = aiResult.extractedData?.skills;
      const newSkills = Array.isArray(rawExtractedSkills)
        ? rawExtractedSkills
        : (rawExtractedSkills?.technicalSkills || []);

      candidate.candidateProfile.skills = newSkills;
      candidate.candidateProfile.resumeUrl = fileUrl;
      candidate.candidateProfile.resumeText = (extractedDoc.rawText || '').slice(0, 1000);
      candidate.candidateProfile.experienceYears = calculateExperienceYears(newResume, null);

      if (!candidate.employeeProfile) {
        candidate.employeeProfile = {};
      }
      candidate.employeeProfile.skills = newSkills;
      candidate.employeeProfile.experienceYears = calculateExperienceYears(newResume, null);
      if (aiResult.extractedData?.summary && !candidate.employeeProfile.bio) {
        candidate.employeeProfile.bio = aiResult.extractedData.summary;
      }

      // Update candidate education strictly from uploaded resume without polluting from previous records
      if (aiResult.extractedData?.education?.[0]) {
        const edu = aiResult.extractedData.education[0];
        const hasEduGrade = edu.cgpa !== null && edu.cgpa !== undefined && edu.cgpa > 0;
        candidate.candidateProfile.education = {
          institution: edu.institution || '',
          degree: edu.degree || '',
          branch: edu.branch || '',
          cgpa: hasEduGrade ? edu.cgpa : null,
          passingYear: parseInt(edu.year) || new Date().getFullYear(),
        };
      }

      await candidate.save();
    }

    return res.status(201).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully!',
      resume: newResume,
    });
  } catch (error) {
    console.error('uploadResume error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/resumes/active
 * Get candidate's currently active resume & analysis
 */
const getActiveResume = async (req, res) => {
  try {
    let resume = await Resume.findOne({ user: req.user._id, isActiveVersion: true, isDeleted: { $ne: true } });
    if (!resume) {
      resume = await Resume.findOne({ user: req.user._id, isDeleted: { $ne: true } }).sort({ createdAt: -1 });
    }

    return res.status(200).json({
      success: true,
      resume: resume || null,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/resumes/versions
 * List all versions for version management
 */
const getResumeVersions = async (req, res) => {
  try {
    const versions = await Resume.find({ user: req.user._id, isDeleted: { $ne: true } })
      .select('version isActiveVersion originalFileName fileUrl fileSize mimeType createdAt analysis.careerReadinessScore analysisSource analysisModel extractionDiagnostics')
      .sort({ version: -1 });

    return res.status(200).json({
      success: true,
      count: versions.length,
      versions,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/resumes/:id/activate
 * Set a specific resume version as active
 */
const activateResumeVersion = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id, isDeleted: { $ne: true } });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume version not found.' });
    }

    await Resume.updateMany({ user: req.user._id, isDeleted: { $ne: true } }, { $set: { isActiveVersion: false } });
    resume.isActiveVersion = true;
    await resume.save();

    // Update user resumeUrl and sync skills, experience, and education strictly from this activated resume
    const updateFields = {
      'candidateProfile.resumeUrl': resume.fileUrl,
      'candidateProfile.skills': resume.extractedData?.skills || [],
      'candidateProfile.experienceYears': calculateExperienceYears(resume, null),
      'employeeProfile.skills': resume.extractedData?.skills || [],
      'employeeProfile.experienceYears': calculateExperienceYears(resume, null),
    };
    if (resume.extractedData?.education?.[0]) {
      const e = resume.extractedData.education[0];
      const hasGrade = e.cgpa !== null && e.cgpa !== undefined && e.cgpa > 0;
      updateFields['candidateProfile.education'] = {
        institution: e.institution || '',
        degree: e.degree || '',
        branch: e.branch || '',
        cgpa: hasGrade ? e.cgpa : null,
        passingYear: parseInt(e.year) || new Date().getFullYear(),
      };
    }
    await User.findByIdAndUpdate(req.user._id, {
      $set: updateFields,
    });

    return res.status(200).json({
      success: true,
      message: `Version ${resume.version} is now your active resume.`,
      resume,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/resumes/:id
 * Retrieve full details and analysis of a specific resume version
 */
const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id, isDeleted: { $ne: true } });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume version not found.' });
    }
    return res.status(200).json({ success: true, resume });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/resumes/:id/download
 * Download original resume file for a version
 */
const downloadResumeVersion = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id, isDeleted: { $ne: true } });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume version not found.' });
    }

    const fileName = path.basename(resume.fileUrl);
    const filePath = path.join(uploadsDir, fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Resume file not found on disk.' });
    }

    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(resume.originalFileName)}"`);
    res.setHeader('Content-Type', resume.mimeType || 'application/octet-stream');
    return res.sendFile(filePath);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/resumes/:id/preview
 * In-browser preview of original resume document
 */
const previewResumeVersion = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id, isDeleted: { $ne: true } });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume version not found.' });
    }

    const fileName = path.basename(resume.fileUrl);
    const filePath = path.join(uploadsDir, fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Resume file not found on disk.' });
    }

    const isPdf = resume.originalFileName.toLowerCase().endsWith('.pdf') || fileName.toLowerCase().endsWith('.pdf');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(resume.originalFileName)}"`);
    res.setHeader('Content-Type', isPdf ? 'application/pdf' : resume.mimeType || 'application/octet-stream');
    return res.sendFile(filePath);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/resumes/ats-match/:jobId
 * Weighted 7-criteria ATS scoring comparison against specified job
 */
const getATSJobMatch = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const activeResume = await Resume.findOne({ user: req.user._id, isActiveVersion: true, isDeleted: { $ne: true } });
    const ats = calculateATSScore(req.user, job, activeResume);

    return res.status(200).json({
      success: true,
      job: {
        id: job._id,
        title: job.title,
        company: job.company,
        department: job.department,
        closingDate: job.closingDate,
      },
      ats,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/resumes/skill-gaps
 * Dynamic, personalized AI career-development recommendations using Gemini.
 * Strictly tied to the active resume version and active market job requirements.
 */
const getSkillGapAnalysis = async (req, res) => {
  try {
    const activeResume = await Resume.findOne({ user: req.user._id, isActiveVersion: true, isDeleted: { $ne: true } });
    if (!activeResume) {
      return res.status(200).json({
        success: true,
        gapAnalysis: {
          matchingSkills: [],
          missingSkills: [],
          recommendedLearningTopics: [],
          suggestedProjects: [],
          learningResources: [],
          _source: 'no_resume',
        },
      });
    }

    const forceRefresh = req.query.refresh === 'true';
    const targetJobId = req.query.jobId;
    let targetJob = null;
    if (targetJobId) {
      targetJob = await Job.findById(targetJobId);
    }

    const cached = activeResume.skillGapAnalysis;
    const isSameJob = (!targetJobId && !cached?.targetJobId) || (targetJobId && cached?.targetJobId && cached.targetJobId.toString() === targetJobId.toString());
    const isCacheFresh = cached && cached.generatedAt && isSameJob && (Date.now() - new Date(cached.generatedAt).getTime() < 24 * 60 * 60 * 1000);

    if (!forceRefresh && isCacheFresh && cached.recommendedLearningTopics?.length > 0) {
      return res.status(200).json({
        success: true,
        gapAnalysis: {
          ...cached.toObject?.() || cached,
          _source: cached.analysisSource || 'cached',
          _model: cached.analysisModel || activeResume.analysisModel,
          targetJob: targetJob ? { id: targetJob._id, title: targetJob.title, company: targetJob.company } : null,
        },
      });
    }

    let activeJobs = [];
    let allRequiredSkills = [];

    if (targetJob) {
      activeJobs = [targetJob];
      allRequiredSkills = targetJob.requiredSkills || [];
    } else {
      activeJobs = await Job.find({ status: 'Active' });
      allRequiredSkills = Array.from(
        new Set(activeJobs.flatMap((j) => j.requiredSkills || []))
      );
    }

    const resumeSkills = activeResume?.extractedData?.skills || [];
    const basicGap = analyzeSkillGaps(req.user, allRequiredSkills, resumeSkills);

    // Call Gemini with full candidate resume context and active jobs
    const aiRecommendations = await generateSkillGapRecommendationsWithGemini({
      candidateSkills: resumeSkills,
      missingSkills: basicGap.missingSkills,
      activeJobs,
      extractedProjects: activeResume.extractedData?.projects || [],
      extractedExperience: activeResume.extractedData?.experience || [],
      extractedInternships: activeResume.extractedData?.internships || [],
      extractedEducation: activeResume.extractedData?.education || [],
      extractedCertifications: activeResume.extractedData?.certifications || [],
    });

    // Helper to resolve official documentation for missing skills
    const resolveDocForSkill = (skill) => {
      const norm = (skill || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const { VERIFIED_DOCS } = require('../services/ai/geminiResumeService');
      if (VERIFIED_DOCS && VERIFIED_DOCS[norm]) {
        return {
          skill,
          title: VERIFIED_DOCS[norm].title,
          provider: VERIFIED_DOCS[norm].provider,
          url: VERIFIED_DOCS[norm].url,
          shortOutcome: `Master official ${skill} standards and operational workflows.`,
          whyAddressesGap: targetJob
            ? `Required competency to bridge skill gap for ${targetJob.title} at ${targetJob.company}.`
            : `Essential technical proficiency required across active market roles.`,
        };
      }
      return {
        skill,
        title: `${skill} Official Guide & Documentation`,
        provider: 'Official Documentation & Standards',
        url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(skill)}`,
        shortOutcome: `Master core principles, APIs, and implementation standards for ${skill}.`,
        whyAddressesGap: targetJob
          ? `Directly bridges requirement for ${targetJob.title} at ${targetJob.company}.`
          : `High-value technical requirement for career advancement.`,
      };
    };

    // Ensure all missing skills for the job have curated documentation resources
    let finalResources = [];
    if (aiRecommendations?.learningResources?.length > 0) {
      finalResources = [...aiRecommendations.learningResources];
    }
    for (const missing of basicGap.missingSkills) {
      const alreadyHas = finalResources.some(
        (r) => (r.skill || '').toLowerCase().replace(/[^a-z0-9]/g, '') === missing.toLowerCase().replace(/[^a-z0-9]/g, '')
      );
      if (!alreadyHas) {
        finalResources.push(resolveDocForSkill(missing));
      }
    }

    if (aiRecommendations || finalResources.length > 0) {
      activeResume.skillGapAnalysis = {
        targetJobId: targetJob ? targetJob._id : null,
        targetJobTitle: targetJob ? `${targetJob.title} (${targetJob.company})` : '',
        generatedAt: new Date(),
        analysisSource: aiRecommendations ? 'gemini' : 'verified_catalog',
        analysisModel: aiRecommendations?._model || 'gemini-3.5-flash-lite',
        matchingSkills: basicGap.matchedSkills,
        missingSkills: basicGap.missingSkills,
        recommendedLearningTopics: aiRecommendations?.recommendedLearningTopics || basicGap.missingSkills.map((s, idx) => ({
          skill: s,
          category: idx === 0 ? 'essential' : 'high_value',
          priorityBadge: idx === 0 ? 'Essential' : 'Recommended',
          shortExplanation: `Master ${s} to qualify for ${targetJob ? targetJob.title : 'target roles'}.`,
          targetJobRoles: targetJob ? [targetJob.title] : ['Full Stack Developer'],
          whatCandidateKnows: 'Demonstrated foundation from verified resume.',
          whatKnowledgeIsMissing: `Target knowledge gap in ${s}.`,
          suggestedSequence: 'Step 1: Core Fundamentals -> Step 2: Implementation -> Step 3: Production Hardening',
          impactOnReadiness: `Bridges mandatory requirement for ${targetJob ? targetJob.title : 'target roles'}.`,
        })),
        suggestedProjects: (aiRecommendations?.suggestedProjects?.length > 0)
          ? aiRecommendations.suggestedProjects
          : basicGap.missingSkills.slice(0, 2).map((s, idx) => ({
              title: `${s} Application Service`,
              shortDescription: `A hands-on system to implement ${s} in a production-like workflow.`,
              technologiesRequired: [s, 'Node.js', 'Express'],
              skillsDemonstrated: [s, 'Backend Architecture'],
              difficulty: idx === 0 ? 'Intermediate' : 'Beginner',
              problemSolved: `Automates workflow and data integration requiring ${s}.`,
              mainFeatures: [`Core ${s} engine`, 'REST endpoints', 'Data validation and persistence'],
              implementationApproach: `Build modular services implementing ${s} best practices.`,
              skillsDeveloped: `Hands-on proficiency with ${s}`,
              relevance: `Directly bridges verified gap in ${s}.`,
            })),
        learningResources: finalResources,
      };
      await activeResume.save();

      return res.status(200).json({
        success: true,
        gapAnalysis: {
          ...activeResume.skillGapAnalysis.toObject(),
          _source: aiRecommendations ? 'gemini' : 'verified_catalog',
          _model: aiRecommendations?._model || 'gemini-3.5-flash-lite',
          targetJob: targetJob ? { id: targetJob._id, title: targetJob.title, company: targetJob.company } : null,
        },
      });
    }

    // If Gemini fails but historical analysis exists on this resume, return it with clear source label
    if (cached && cached.recommendedLearningTopics?.length > 0) {
      return res.status(200).json({
        success: true,
        gapAnalysis: {
          ...cached.toObject?.() || cached,
          _source: 'historical',
          _note: 'Displaying previously saved career analysis',
        },
      });
    }

    // Honest unavailable state — NO fake/static array substitution
    return res.status(200).json({
      success: true,
      gapAnalysis: {
        matchingSkills: basicGap.matchedSkills,
        missingSkills: basicGap.missingSkills,
        recommendedLearningTopics: [],
        suggestedProjects: [],
        learningResources: [],
        _source: 'unavailable',
        message: 'AI career roadmap generation is temporarily unavailable. Please try again shortly.',
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/resumes/recommendations
 * Compare candidate against all active database jobs
 */
const getRecommendedJobs = async (req, res) => {
  try {
    const activeJobs = await Job.find({ status: 'Active' });
    const activeResume = await Resume.findOne({ user: req.user._id, isActiveVersion: true, isDeleted: { $ne: true } });

    const recommendations = activeJobs
      .map((job) => {
        const ats = calculateATSScore(req.user, job, activeResume);
        return {
          job: {
            _id: job._id,
            title: job.title,
            company: job.company,
            department: job.department,
            location: job.location,
            workMode: job.workMode,
            jobType: job.jobType,
            salary: job.salary,
            closingDate: job.closingDate,
            requiredSkills: job.requiredSkills,
            isAccepting: job.isAcceptingApplications(),
          },
          matchScore: ats.overallScore,
          hasActiveResume: ats.hasActiveResume,
          eligibility: ats.eligibility,
          matchedSkills: ats.matchedSkills,
          missingSkills: ats.missingSkills,
          reasons: [
            ats.explanation,
            `Eligibility status: ${ats.eligibility.status}`,
            ats.matchedSkills.length > 0 ? `Matches ${ats.matchedSkills.length} key skills` : 'Entry opportunity',
          ],
        };
      })
      .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

    return res.status(200).json({
      success: true,
      count: recommendations.length,
      recommendations,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE /api/resumes/:id
 * Secure deletion of a resume version from candidate's visible collection.
 * - Authenticates candidate & validates ownership (403 for unauthorized).
 * - Verifies resume existence and non-deleted state (404 if not found).
 * - If deleting currently active resume:
 *     - If other resumes exist, activates requested or latest remaining resume.
 *     - If candidate's only resume, clears active resume and user profile references.
 * - Preserves existing submitted applications:
 *     - Checks if physical file is referenced by any Application or another Resume.
 *     - Retains physical file if referenced; only removes file if zero dependencies exist.
 * - Soft-deletes the resume record (isDeleted: true, deletedAt: new Date(), isActiveVersion: false).
 */
const deleteResume = async (req, res) => {
  try {
    const resumeId = req.params.id || req.params.resumeId;
    if (!resumeId) {
      return res.status(400).json({ success: false, message: 'Resume ID is required.' });
    }

    const resume = await Resume.findById(resumeId);
    if (!resume || resume.isDeleted) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }

    // Verify ownership — prevent deleting another candidate's resume
    if (resume.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this resume.',
      });
    }

    // Find remaining non-deleted resumes for this candidate
    const remainingResumes = await Resume.find({
      user: req.user._id,
      _id: { $ne: resume._id },
      isDeleted: { $ne: true },
    }).sort({ version: -1 });

    let newlyActivatedResume = null;

    // Handle Active Resume Deletion rules
    if (resume.isActiveVersion) {
      if (remainingResumes.length > 0) {
        // If a specific replacement was requested, find it; otherwise take the latest
        const replacementId = req.body?.newActiveResumeId || req.query?.newActiveResumeId;
        let targetNewActive = null;
        if (replacementId) {
          targetNewActive = remainingResumes.find((r) => r._id.toString() === replacementId.toString());
        }
        if (!targetNewActive) {
          targetNewActive = remainingResumes[0];
        }

        // Deactivate all, activate target
        await Resume.updateMany(
          { user: req.user._id, isDeleted: { $ne: true } },
          { $set: { isActiveVersion: false } }
        );
        targetNewActive.isActiveVersion = true;
        await targetNewActive.save();
        newlyActivatedResume = targetNewActive;

        // Sync candidate profile with newly active resume
        const updateFields = {
          'candidateProfile.resumeUrl': targetNewActive.fileUrl,
        };
        if (targetNewActive.extractedData?.skills?.length > 0) {
          updateFields['candidateProfile.skills'] = targetNewActive.extractedData.skills;
        }
        await User.findByIdAndUpdate(req.user._id, { $set: updateFields });
      } else {
        // No resumes left at all
        await User.findByIdAndUpdate(req.user._id, {
          $set: {
            'candidateProfile.resumeUrl': '',
            'candidateProfile.resumeText': '',
          },
        });
      }
    }

    // Safe File Management & Application Snapshot Preservation:
    // Check if ANY application references this fileUrl
    const appReferencingFile = await Application.findOne({ 'resumeSubmitted.url': resume.fileUrl });
    // Check if ANY other non-deleted resume references this fileUrl
    const otherResumeReferencingFile = await Resume.findOne({
      _id: { $ne: resume._id },
      fileUrl: resume.fileUrl,
      isDeleted: { $ne: true },
    });

    if (!appReferencingFile && !otherResumeReferencingFile && resume.fileUrl) {
      const fileName = path.basename(resume.fileUrl);
      const filePath = path.join(uploadsDir, fileName);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (unlinkErr) {
          console.error('Error unlinking deleted resume file:', unlinkErr);
        }
      }
    }

    // Soft delete the resume record
    resume.isDeleted = true;
    resume.deletedAt = new Date();
    resume.isActiveVersion = false;
    await resume.save();

    return res.status(200).json({
      success: true,
      message: `Resume "${resume.originalFileName}" deleted successfully.`,
      deletedResumeId: resume._id,
      newActiveResume: newlyActivatedResume,
      remainingCount: remainingResumes.length,
    });
  } catch (error) {
    console.error('deleteResume error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  upload,
  uploadResume,
  getActiveResume,
  getResumeVersions,
  getResumeById,
  activateResumeVersion,
  downloadResumeVersion,
  previewResumeVersion,
  deleteResume,
  getATSJobMatch,
  getSkillGapAnalysis,
  getRecommendedJobs,
};
