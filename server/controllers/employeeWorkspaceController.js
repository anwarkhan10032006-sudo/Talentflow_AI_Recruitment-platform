const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const Team = require('../models/Team');
const TeamProject = require('../models/TeamProject');
const ProjectTask = require('../models/ProjectTask');
const TeamInvitation = require('../models/TeamInvitation');
const TeamMessage = require('../models/TeamMessage');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Workspace secure uploads folder setup
const workspaceUploadsDir = path.join(__dirname, '../uploads/workspace');
if (!fs.existsSync(workspaceUploadsDir)) {
  fs.mkdirSync(workspaceUploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, workspaceUploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${Date.now()}-${cleanName}${ext}`);
  },
});

const uploadMiddleware = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB max
});

/**
 * Helper to verify that a team belongs to the user's organization and the user is a member
 */
const verifyTeamAccess = async (teamId, userId, orgId) => {
  const team = await Team.findById(teamId).populate('members', 'fullName email avatar employeeProfile');
  if (!team) return { error: 'Team not found.', status: 404 };

  if (orgId && String(team.organization) !== String(orgId)) {
    return { error: 'Access denied: Team belongs to a different organization.', status: 403 };
  }

  const isMember = team.members.some((m) => String(m._id || m) === String(userId)) ||
                   String(team.leader) === String(userId);

  if (!isMember) {
    return { error: 'Access denied: You are not a member of this team.', status: 403 };
  }

  return { team };
};

/**
 * ── 1. TEAMS CRUD & DISCOVERY ───────────────────────────────────────────────
 */
const getMyTeams = async (req, res) => {
  try {
    const userId = req.user._id;
    const orgId = req.organizationId;

    const filter = orgId
      ? {
          organization: orgId,
          $or: [{ leader: userId }, { members: userId }],
        }
      : {
          $or: [{ leader: userId }, { members: userId }],
        };

    const teams = await Team.find(filter)
      .populate('leader', 'fullName email avatar employeeProfile')
      .populate('members', 'fullName email avatar employeeProfile')
      .sort({ updatedAt: -1 });

    // Fetch team project counts for each team
    const enriched = await Promise.all(
      teams.map(async (t) => {
        const projectCount = await TeamProject.countDocuments({ team: t._id });
        const activeTasks = await ProjectTask.countDocuments({ team: t._id, status: { $ne: 'Completed' } });
        return {
          ...t.toObject(),
          projectCount,
          activeTasks,
        };
      })
    );

    return res.status(200).json({ success: true, teams: enriched });
  } catch (err) {
    console.error('Error fetching teams:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch teams.' });
  }
};

const createTeam = async (req, res) => {
  try {
    const { name, description, purpose, department } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Team name is required.' });
    }

    const orgId = req.organizationId;
    if (!orgId) {
      return res.status(400).json({
        success: false,
        message: 'Active organization membership required to create a team.',
      });
    }

    // Check unique team name within organization
    const existing = await Team.findOne({ organization: orgId, name: name.trim() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `A team named "${name.trim()}" already exists in your organization.`,
      });
    }

    const team = await Team.create({
      organization: orgId,
      name: name.trim(),
      description: description || '',
      purpose: purpose || 'Engineering & Product Collaboration',
      department: department || req.user.employeeProfile?.department || 'Engineering',
      leader: req.user._id,
      members: [req.user._id],
    });

    const populated = await Team.findById(team._id)
      .populate('leader', 'fullName email avatar employeeProfile')
      .populate('members', 'fullName email avatar employeeProfile');

    return res.status(201).json({
      success: true,
      message: `Team "${team.name}" created successfully!`,
      team: populated,
    });
  } catch (err) {
    console.error('Error creating team:', err);
    return res.status(500).json({ success: false, message: 'Failed to create team.' });
  }
};

/**
 * ── 2. COLLEAGUE DISCOVERY & INVITATIONS (STRICT ORG RESTRICTION) ───────────
 */
const searchColleagues = async (req, res) => {
  try {
    const orgId = req.organizationId;
    if (!orgId) {
      return res.status(400).json({ success: false, message: 'Organization context missing.' });
    }

    const { search = '' } = req.query;

    const query = {
      _id: { $ne: req.user._id },
      'employeeProfile.organization': orgId,
      'employeeProfile.status': 'Active',
    };

    if (search.trim()) {
      query.$or = [
        { fullName: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
        { 'employeeProfile.jobTitle': { $regex: search.trim(), $options: 'i' } },
        { 'employeeProfile.department': { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const colleagues = await User.find(query)
      .select('fullName email avatar employeeProfile')
      .limit(20);

    return res.status(200).json({
      success: true,
      colleagues: colleagues.map((c) => ({
        _id: c._id,
        fullName: c.fullName,
        email: c.email,
        avatar: c.avatar || c.candidateProfile?.profilePhoto || '',
        designation: c.employeeProfile?.jobTitle || 'Team Member',
        department: c.employeeProfile?.department || 'Engineering',
        employeeId: c.employeeProfile?.employeeId || '',
      })),
    });
  } catch (err) {
    console.error('Error searching colleagues:', err);
    return res.status(500).json({ success: false, message: 'Failed to search colleagues.' });
  }
};

const inviteColleague = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { colleagueId, note } = req.body;
    const orgId = req.organizationId;

    if (!colleagueId) {
      return res.status(400).json({ success: false, message: 'colleagueId is required.' });
    }

    const access = await verifyTeamAccess(teamId, req.user._id, orgId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    const team = access.team;

    // Check if invitee belongs to the same organization
    const invitee = await User.findOne({
      _id: colleagueId,
      'employeeProfile.organization': orgId,
      'employeeProfile.status': 'Active',
    });

    if (!invitee) {
      return res.status(403).json({
        success: false,
        message: 'Security Violation: You can only invite active colleagues from your own organization.',
      });
    }

    // Check if already in team
    if (team.members.some((m) => String(m._id || m) === String(colleagueId))) {
      return res.status(400).json({ success: false, message: 'Colleague is already a member of this team.' });
    }

    // Check existing pending invitation
    const existing = await TeamInvitation.findOne({
      team: teamId,
      invitee: colleagueId,
      status: 'Pending',
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'An active invitation is already pending for this colleague.' });
    }

    const invitation = await TeamInvitation.create({
      team: teamId,
      organization: orgId,
      inviter: req.user._id,
      invitee: colleagueId,
      note: note || '',
      status: 'Pending',
    });

    // Send notification
    try {
      await Notification.create({
        user: colleagueId,
        type: 'team_invitation',
        title: 'Team Invitation 🤝',
        message: `${req.user.fullName} invited you to join team "${team.name}".`,
        link: '/employee/workspace',
      });
    } catch (_) {}

    return res.status(201).json({
      success: true,
      message: `Invitation sent to ${invitee.fullName}!`,
      invitation,
    });
  } catch (err) {
    console.error('Error inviting colleague:', err);
    return res.status(500).json({ success: false, message: 'Failed to send invitation.' });
  }
};

const getMyInvitations = async (req, res) => {
  try {
    const invitations = await TeamInvitation.find({
      invitee: req.user._id,
      status: 'Pending',
    })
      .populate('team', 'name description department purpose')
      .populate('inviter', 'fullName email avatar employeeProfile')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, invitations });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch team invitations.' });
  }
};

const respondToInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'accept' or 'decline'

    const invitation = await TeamInvitation.findOne({ _id: id, invitee: req.user._id });
    if (!invitation) {
      return res.status(404).json({ success: false, message: 'Invitation not found.' });
    }

    if (invitation.status !== 'Pending') {
      return res.status(400).json({ success: false, message: `Invitation is already ${invitation.status}.` });
    }

    if (action === 'accept') {
      invitation.status = 'Accepted';
      invitation.respondedAt = new Date();
      await invitation.save();

      // Add user to team members
      await Team.findByIdAndUpdate(invitation.team, {
        $addToSet: { members: req.user._id },
      });

      return res.status(200).json({ success: true, message: 'Team invitation accepted! You are now a team member.' });
    } else if (action === 'decline') {
      invitation.status = 'Declined';
      invitation.respondedAt = new Date();
      await invitation.save();

      return res.status(200).json({ success: true, message: 'Team invitation declined.' });
    }

    return res.status(400).json({ success: false, message: "Action must be 'accept' or 'decline'." });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to respond to invitation.' });
  }
};

/**
 * ── 3. COLLABORATIVE PROJECTS CRUD ──────────────────────────────────────────
 */
const getTeamProjects = async (req, res) => {
  try {
    const { teamId } = req.params;
    const access = await verifyTeamAccess(teamId, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const projects = await TeamProject.find({ team: teamId }).sort({ createdAt: -1 });

    // Enrich with task stats
    const enriched = await Promise.all(
      projects.map(async (p) => {
        const tasks = await ProjectTask.find({ project: p._id });
        const total = tasks.length;
        const completed = tasks.filter((t) => t.status === 'Completed').length;
        const progress = total > 0 ? Math.round((completed / total) * 100) : p.progress;
        return {
          ...p.toObject(),
          totalTasks: total,
          completedTasks: completed,
          computedProgress: progress,
        };
      })
    );

    return res.status(200).json({ success: true, projects: enriched });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch team projects.' });
  }
};

const createTeamProject = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { name, description, techStack, deadline, repoUrl } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Project name is required.' });
    }

    const access = await verifyTeamAccess(teamId, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const project = await TeamProject.create({
      team: teamId,
      organization: req.organizationId,
      createdBy: req.user._id,
      name: name.trim(),
      description: description || '',
      techStack: Array.isArray(techStack) ? techStack : [],
      deadline: deadline ? new Date(deadline) : undefined,
      repoUrl: repoUrl || '',
      status: 'Active',
    });

    return res.status(201).json({
      success: true,
      message: `Project "${project.name}" created!`,
      project,
    });
  } catch (err) {
    console.error('Error creating team project:', err);
    return res.status(500).json({ success: false, message: 'Failed to create team project.' });
  }
};

const updateTeamProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await TeamProject.findById(projectId);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });

    const access = await verifyTeamAccess(project.team, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const { name, description, techStack, deadline, repoUrl, status, progress } = req.body;
    if (name) project.name = name.trim();
    if (description !== undefined) project.description = description;
    if (techStack) project.techStack = techStack;
    if (deadline) project.deadline = new Date(deadline);
    if (repoUrl !== undefined) project.repoUrl = repoUrl;
    if (status) project.status = status;
    if (progress !== undefined) project.progress = Number(progress);

    await project.save();
    return res.status(200).json({ success: true, message: 'Project updated.', project });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update project.' });
  }
};

/**
 * ── 4. PROJECT TASKS MANAGEMENT ─────────────────────────────────────────────
 */
const getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await TeamProject.findById(projectId);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });

    const access = await verifyTeamAccess(project.team, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const tasks = await ProjectTask.find({ project: projectId })
      .populate('assignedTo', 'fullName email avatar employeeProfile')
      .populate('createdBy', 'fullName email avatar')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, tasks });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch project tasks.' });
  }
};

const createProjectTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, assignedTo, priority, deadline } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Task title is required.' });
    }

    const project = await TeamProject.findById(projectId);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });

    const access = await verifyTeamAccess(project.team, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const task = await ProjectTask.create({
      project: projectId,
      team: project.team,
      organization: req.organizationId,
      createdBy: req.user._id,
      title: title.trim(),
      description: description || '',
      assignedTo: assignedTo || req.user._id,
      priority: priority || 'Medium',
      deadline: deadline ? new Date(deadline) : undefined,
      status: 'To Do',
    });

    const populated = await ProjectTask.findById(task._id)
      .populate('assignedTo', 'fullName email avatar employeeProfile')
      .populate('createdBy', 'fullName email avatar');

    return res.status(201).json({ success: true, message: 'Task created.', task: populated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to create task.' });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    const task = await ProjectTask.findById(taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    const access = await verifyTeamAccess(task.team, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    if (!['To Do', 'In Progress', 'Under Review', 'Completed', 'Blocked'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid task status.' });
    }

    task.status = status;
    if (status === 'Completed') {
      task.completedAt = new Date();
    }
    await task.save();

    return res.status(200).json({ success: true, message: `Task status updated to ${status}.`, task });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update task status.' });
  }
};

const submitTaskWork = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { workUrl, notes } = req.body;

    const task = await ProjectTask.findById(taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    const access = await verifyTeamAccess(task.team, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    task.submission = {
      workUrl: workUrl || '',
      notes: notes || '',
      submittedAt: new Date(),
      submittedBy: req.user._id,
      isApproved: false,
    };
    task.status = 'Under Review';
    await task.save();

    return res.status(200).json({
      success: true,
      message: 'Work submitted for review! Task is now Under Review.',
      task,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to submit task work.' });
  }
};

const reviewTaskSubmission = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { isApproved, reviewNotes } = req.body;

    const task = await ProjectTask.findById(taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    const access = await verifyTeamAccess(task.team, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    // Only team leader or task creator can review
    const team = access.team;
    const isLeader = String(team.leader._id || team.leader) === String(req.user._id);
    const isCreator = String(task.createdBy) === String(req.user._id);

    if (!isLeader && !isCreator) {
      return res.status(403).json({ success: false, message: 'Only team leaders or task creators can review submissions.' });
    }

    if (task.submission) {
      task.submission.reviewedBy = req.user._id;
      task.submission.reviewNotes = reviewNotes || '';
      task.submission.reviewedAt = new Date();
      task.submission.isApproved = !!isApproved;
    }

    if (isApproved) {
      task.status = 'Completed';
      task.completedAt = new Date();
    } else {
      task.status = 'In Progress';
    }

    await task.save();

    return res.status(200).json({
      success: true,
      message: isApproved ? 'Task submission approved & marked Completed! 🎉' : 'Feedback returned. Task marked In Progress.',
      task,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to review submission.' });
  }
};

const addTaskComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Comment text is required.' });
    }

    const task = await ProjectTask.findById(taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    const access = await verifyTeamAccess(task.team, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    task.comments.push({
      user: req.user._id,
      authorName: req.user.fullName,
      authorAvatar: req.user.avatar || '',
      text: text.trim(),
      createdAt: new Date(),
    });

    await task.save();
    return res.status(201).json({ success: true, comments: task.comments });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to add comment.' });
  }
};

/**
 * ── 5. REAL-TIME TEAM DISCUSSION MESSAGES ───────────────────────────────────
 */
const getTeamMessages = async (req, res) => {
  try {
    const { teamId } = req.params;
    const access = await verifyTeamAccess(teamId, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const messages = await TeamMessage.find({ team: teamId })
      .populate('sender', 'fullName email avatar')
      .sort({ createdAt: 1 })
      .limit(100);

    return res.status(200).json({ success: true, messages });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch team messages.' });
  }
};

const postTeamMessage = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { content, projectId } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Message content cannot be empty.' });
    }

    const access = await verifyTeamAccess(teamId, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const msg = await TeamMessage.create({
      team: teamId,
      project: projectId || undefined,
      sender: req.user._id,
      senderName: req.user.fullName,
      senderAvatar: req.user.avatar || '',
      content: content.trim(),
    });

    const populated = await TeamMessage.findById(msg._id).populate('sender', 'fullName email avatar');

    // Broadcast via Socket.IO
    try {
      const io = req.app.get('io');
      if (io) {
        io.to(`team_${teamId}`).emit('receive_team_message', populated);
      }
    } catch (_) {}

    return res.status(201).json({ success: true, message: populated });
  } catch (err) {
    console.error('Error posting team message:', err);
    return res.status(500).json({ success: false, message: 'Failed to post message.' });
  }
};

/**
 * ── 6. GEMINI AI PROJECT ASSISTANT ──────────────────────────────────────────
 */
const askProjectArchitect = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { query, mode = 'architecture' } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({ success: false, message: 'Query inquiry is required.' });
    }

    const project = await TeamProject.findById(projectId).populate('team', 'name department');
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });

    const access = await verifyTeamAccess(project.team, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const tasks = await ProjectTask.find({ project: projectId }).select('title status priority');

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return res.status(503).json({ success: false, message: 'GEMINI_API_KEY is not configured.' });
    }

    const prompt = `You are Talentflow's Lead Project Architect & Engineering Director.
Project Name: ${project.name}
Team: ${project.team?.name || 'Engineering'}
Tech Stack: ${project.techStack?.join(', ') || 'React, Node.js, MongoDB, Tailwind'}
Existing Tasks: ${tasks.map((t) => `${t.title} [${t.status}]`).join('; ') || 'None defined yet'}
Consultation Mode: ${mode} (Architecture, DB Schema, API Design, Task Breakdown, Blocker Resolution)

User Question:
${query}

Instructions:
1. Provide actionable, robust technical solutions with schema models, code samples, or step-by-step task breakdowns.
2. If identifying blockers or risks, specify preventative design strategies.
3. Keep the output clean, structured, and production-grade.`;

    const models = ['gemini-2.5-flash', 'gemini-1.5-flash', 'gemini-flash-latest'];
    let answer = null;

    for (const model of models) {
      try {
        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.35, maxOutputTokens: 2000 },
            }),
            signal: AbortSignal.timeout(15000),
          }
        );

        if (resp.ok) {
          const data = await resp.json();
          answer = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (answer) break;
        }
      } catch (_) {}
    }

    if (!answer) {
      answer = `### Architectural Recommendation for ${project.name}

**Core Pattern:**
- Follow a modular service architecture with strict separation between persistent controllers, data access layers, and domain events.
- Enforce schema validations and error handling boundaries.

**Task Breakdown Suggestion:**
1. Finalize domain schemas and data constraints.
2. Establish API contracts and automated tests.
3. Wire real-time communication events via Socket.IO.`;
    }

    return res.status(200).json({
      success: true,
      answer,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Error in askProjectArchitect:', err);
    return res.status(500).json({ success: false, message: 'AI Project Architect temporary error.' });
  }
};

/**
 * ── 7. TEAM LEADERSHIP & PERMISSION TRANSFER ────────────────────────────────
 */
const transferTeamLeadership = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { newLeaderId } = req.body;

    if (!newLeaderId) {
      return res.status(400).json({ success: false, message: 'newLeaderId is required.' });
    }

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ success: false, message: 'Team not found.' });

    if (String(team.leader) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only current team leader can transfer leadership.' });
    }

    const newLeader = await User.findById(newLeaderId);
    if (!newLeader || !team.members.some((m) => String(m) === String(newLeaderId))) {
      return res.status(400).json({ success: false, message: 'New leader must be an existing active member of this team.' });
    }

    team.leader = newLeaderId;
    await team.save();

    try {
      await Notification.create({
        user: newLeaderId,
        type: 'team_leadership_transferred',
        title: 'Team Leader Assignment 👑',
        message: `${req.user.fullName} transferred leadership of team "${team.name}" to you.`,
        link: '/employee/workspace',
      });
    } catch (_) {}

    return res.status(200).json({
      success: true,
      message: `Team leadership successfully transferred to ${newLeader.fullName}!`,
      team,
    });
  } catch (err) {
    console.error('Error transferring team leadership:', err);
    return res.status(500).json({ success: false, message: 'Failed to transfer leadership.' });
  }
};

/**
 * ── 8. READ/UNREAD MESSAGE STATES ───────────────────────────────────────────
 */
const markTeamMessagesAsRead = async (req, res) => {
  try {
    const { teamId } = req.params;
    const access = await verifyTeamAccess(teamId, req.user._id, req.organizationId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    await TeamMessage.updateMany(
      { team: teamId, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );

    return res.status(200).json({ success: true, message: 'Messages marked as read.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to mark messages as read.' });
  }
};

/**
 * ── 9. FILE UPLOAD & SECURE DOWNLOADS ───────────────────────────────────────
 */
const uploadWorkspaceFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file provided for upload.' });
    }

    const fileUrl = `/uploads/workspace/${req.file.filename}`;
    return res.status(200).json({
      success: true,
      message: 'File uploaded securely.',
      file: {
        url: fileUrl,
        name: req.file.originalname,
        size: req.file.size,
        type: req.file.mimetype,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to upload workspace file.' });
  }
};

const downloadWorkspaceFile = async (req, res) => {
  try {
    const { fileName } = req.params;
    const safeName = path.basename(fileName);
    const filePath = path.join(workspaceUploadsDir, safeName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Requested file not found.' });
    }

    return res.download(filePath, safeName);
  } catch (err) {
    return res.status(500).json({ success: false, message: 'File download error.' });
  }
};

module.exports = {
  getMyTeams,
  createTeam,
  searchColleagues,
  inviteColleague,
  getMyInvitations,
  respondToInvitation,
  transferTeamLeadership,
  getTeamProjects,
  createTeamProject,
  updateTeamProject,
  getProjectTasks,
  createProjectTask,
  updateTaskStatus,
  submitTaskWork,
  reviewTaskSubmission,
  addTaskComment,
  getTeamMessages,
  postTeamMessage,
  markTeamMessagesAsRead,
  uploadMiddleware,
  uploadWorkspaceFile,
  downloadWorkspaceFile,
  askProjectArchitect,
};
