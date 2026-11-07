const mongoose = require('mongoose');
const DevelopmentGoal = require('../models/DevelopmentGoal');
const PersonalProject = require('../models/PersonalProject');
const Resume = require('../models/Resume');
const User = require('../models/User');

/**
 * Helper to call Gemini AI for career guidance using native fetch
 */
const callGeminiCareerAssistant = async (prompt, systemContext) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
  }

  const models = ['gemini-2.5-flash', 'gemini-1.5-flash', 'gemini-flash-latest'];
  for (const model of models) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `${systemContext}\n\nEmployee Inquiry:\n${prompt}\n\nProvide structured, professional advice with concrete steps, suggested architectures or study resources, and realistic timelines.`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 1500,
            },
          }),
          signal: AbortSignal.timeout(15000),
        }
      );

      if (resp.ok) {
        const data = await resp.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch (_) {}
  }
  throw new Error('All Gemini models failed to generate content');
};

/**
 * ── 1. GOALS CRUD ───────────────────────────────────────────────────────────
 */
const getGoals = async (req, res) => {
  try {
    const goals = await DevelopmentGoal.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, goals });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch development goals.' });
  }
};

const createGoal = async (req, res) => {
  try {
    const { title, description, category, priority, targetDate, relatedSkills, milestones } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Goal title is required.' });
    }

    const goal = await DevelopmentGoal.create({
      user: req.user._id,
      organization: req.organizationId,
      title: title.trim(),
      description: description || '',
      category: category || 'Technical Skill',
      priority: priority || 'Medium',
      targetDate: targetDate ? new Date(targetDate) : undefined,
      relatedSkills: Array.isArray(relatedSkills) ? relatedSkills : (relatedSkills ? [relatedSkills] : []),
      milestones: Array.isArray(milestones) ? milestones : [],
    });

    return res.status(201).json({ success: true, message: 'Development goal created successfully.', goal });
  } catch (err) {
    console.error('Error creating goal:', err);
    return res.status(500).json({ success: false, message: 'Failed to create goal.' });
  }
};

const updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const goal = await DevelopmentGoal.findOne({ _id: id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal not found.' });
    }

    const { title, description, category, priority, targetDate, relatedSkills, milestones, progress, status } = req.body;
    if (title) goal.title = title.trim();
    if (description !== undefined) goal.description = description;
    if (category) goal.category = category;
    if (priority) goal.priority = priority;
    if (targetDate) goal.targetDate = new Date(targetDate);
    if (relatedSkills) goal.relatedSkills = relatedSkills;
    if (milestones) goal.milestones = milestones;
    if (progress !== undefined) goal.progress = Number(progress);
    if (status) {
      goal.status = status;
      if (status === 'Completed') goal.completedAt = new Date();
    }

    await goal.save();
    return res.status(200).json({ success: true, message: 'Goal updated.', goal });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update goal.' });
  }
};

const deleteGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const goal = await DevelopmentGoal.findOneAndDelete({ _id: id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal not found.' });
    }
    return res.status(200).json({ success: true, message: 'Goal deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete goal.' });
  }
};

/**
 * ── 2. PERSONAL PROJECTS CRUD ───────────────────────────────────────────────
 */
const getPersonalProjects = async (req, res) => {
  try {
    const projects = await PersonalProject.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, projects });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch personal projects.' });
  }
};

const createPersonalProject = async (req, res) => {
  try {
    const { name, description, techStack, objectives, skillsTargeted, tasks, deadline, repositoryUrl, liveUrl } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Project name is required.' });
    }

    const project = await PersonalProject.create({
      user: req.user._id,
      organization: req.organizationId,
      name: name.trim(),
      description: description || '',
      techStack: Array.isArray(techStack) ? techStack : [],
      objectives: Array.isArray(objectives) ? objectives : [],
      skillsTargeted: Array.isArray(skillsTargeted) ? skillsTargeted : [],
      tasks: Array.isArray(tasks) ? tasks : [],
      deadline: deadline ? new Date(deadline) : undefined,
      repositoryUrl: repositoryUrl || '',
      liveUrl: liveUrl || '',
      status: 'In Progress',
    });

    return res.status(201).json({ success: true, message: 'Personal project created.', project });
  } catch (err) {
    console.error('Error creating personal project:', err);
    return res.status(500).json({ success: false, message: 'Failed to create personal project.' });
  }
};

const updatePersonalProject = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await PersonalProject.findOne({ _id: id, user: req.user._id });
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const { name, description, techStack, objectives, skillsTargeted, tasks, deadline, progress, status, repositoryUrl, liveUrl } = req.body;
    if (name) project.name = name.trim();
    if (description !== undefined) project.description = description;
    if (techStack) project.techStack = techStack;
    if (objectives) project.objectives = objectives;
    if (skillsTargeted) project.skillsTargeted = skillsTargeted;
    if (tasks) project.tasks = tasks;
    if (deadline) project.deadline = new Date(deadline);
    if (progress !== undefined) project.progress = Number(progress);
    if (status) {
      project.status = status;
      if (status === 'Completed') project.completedAt = new Date();
    }
    if (repositoryUrl !== undefined) project.repositoryUrl = repositoryUrl;
    if (liveUrl !== undefined) project.liveUrl = liveUrl;

    await project.save();
    return res.status(200).json({ success: true, message: 'Personal project updated.', project });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update personal project.' });
  }
};

const deletePersonalProject = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await PersonalProject.findOneAndDelete({ _id: id, user: req.user._id });
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    return res.status(200).json({ success: true, message: 'Personal project deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete personal project.' });
  }
};

/**
 * ── 3. SKILL DEVELOPMENT MATRIX ─────────────────────────────────────────────
 */
const getSkillMatrix = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    const empProfile = user.employeeProfile || {};

    let activeResume = null;
    try {
      activeResume = await Resume.findOne({ user: userId, isActiveVersion: true, isDeleted: { $ne: true } });
      if (!activeResume) {
        activeResume = await Resume.findOne({ user: userId, isDeleted: { $ne: true } }).sort({ createdAt: -1 });
      }
    } catch (_) {}

    const resumeSkills = (activeResume?.extractedData?.skills || []).concat(
      Array.isArray(activeResume?.extractedData?.technicalSkills) ? activeResume.extractedData.technicalSkills : []
    );
    const selfSkills = (empProfile.skills && empProfile.skills.length > 0)
      ? empProfile.skills
      : (user.candidateProfile?.skills || []);
    const projects = await PersonalProject.find({ user: userId });

    const rawSkills = Array.from(new Set([...selfSkills, ...resumeSkills])).filter(Boolean);

    // Compute dynamic matrix rows from candidate's actual evidenced skills
    let matrix = [];
    if (rawSkills.length > 0) {
      const selected = rawSkills.slice(0, 6);
      matrix = selected.map((sk, idx) => {
        const inProjects = projects.some((p) => (p.techStack || []).some((t) => t.toLowerCase().includes(sk.toLowerCase())));
        const currentLevel = inProjects ? 'Intermediate (Level 3)' : (idx < 2 ? 'Intermediate (Level 3)' : 'Foundational (Level 2)');
        const targetLevel = inProjects ? 'Advanced (Level 4)' : 'Advanced (Level 4)';
        return {
          skill: sk,
          currentLevel,
          targetLevel,
          gap: inProjects ? `Advanced patterns, system scale, and architecture governance in ${sk}` : `Practical project implementation & production patterns in ${sk}`,
          evidence: inProjects
            ? `Evidenced in active resume & verified in personal projects`
            : `Evidenced in active resume document (${activeResume?.originalFileName || 'Resume'})`,
          recommendedActivities: `Complete targeted assessments and ship an end-to-end milestone leveraging ${sk}.`,
          status: idx < 3 ? 'In Progress' : 'Planned',
        };
      });
    } else {
      matrix = [
        {
          skill: 'System Architecture & Engineering',
          currentLevel: 'Intermediate (Level 3)',
          targetLevel: 'Advanced (Level 4)',
          gap: 'Scalable service modularity, state management, observability',
          evidence: 'Baseline profile competency',
          recommendedActivities: 'Upload active resume to unlock personalized competency analysis.',
          status: 'In Progress',
        },
      ];
    }

    return res.status(200).json({
      success: true,
      currentDesignation: empProfile.jobTitle || 'Software Engineer',
      level: empProfile.level || 'Mid-Level',
      targetLevel: empProfile.targetLevel || 'Senior Engineer',
      matrix,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load skill development matrix.' });
  }
};

/**
 * ── 4. DEVELOPMENT HISTORY ──────────────────────────────────────────────────
 */
const getDevelopmentHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const completedGoals = await DevelopmentGoal.find({ user: userId, status: 'Completed' }).sort({ completedAt: -1 });
    const completedProjects = await PersonalProject.find({ user: userId, status: 'Completed' }).sort({ completedAt: -1 });

    const history = [];

    completedGoals.forEach((g) => {
      history.push({
        id: g._id,
        type: 'Goal Completed',
        title: g.title,
        category: g.category,
        date: g.completedAt || g.updatedAt,
        details: `${g.milestones?.length || 0} milestones satisfied`,
      });
    });

    completedProjects.forEach((p) => {
      history.push({
        id: p._id,
        type: 'Personal Project Shipped',
        title: p.name,
        category: 'Project',
        date: p.completedAt || p.updatedAt,
        details: `Tech Stack: ${p.techStack?.join(', ') || 'Full-Stack'}`,
      });
    });

    history.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Fallback baseline entry
    if (history.length === 0) {
      history.push({
        id: 'hist-init',
        type: 'Recruitment & Onboarding',
        title: 'Successfully Converted from Candidate to Active Employee',
        category: 'Milestone',
        date: req.user.employeeProfile?.activationDate || req.user.createdAt,
        details: `Assigned to ${req.user.employeeProfile?.companyName || 'Organization'} engineering team.`,
      });
    }

    return res.status(200).json({ success: true, history });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch development history.' });
  }
};

/**
 * ── 5. GEMINI AI CAREER ASSISTANT ───────────────────────────────────────────
 */
const askCareerAssistant = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || !query.trim()) {
      return res.status(400).json({ success: false, message: 'Query prompt is required.' });
    }

    const user = req.user;
    const emp = user.employeeProfile || {};
    const goals = await DevelopmentGoal.find({ user: user._id, status: 'In Progress' });
    const projects = await PersonalProject.find({ user: user._id });

    let activeResume = null;
    try {
      activeResume = await Resume.findOne({ user: user._id, isActiveVersion: true, isDeleted: { $ne: true } });
      if (!activeResume) {
        activeResume = await Resume.findOne({ user: user._id, isDeleted: { $ne: true } }).sort({ createdAt: -1 });
      }
    } catch (_) {}

    const allSkills = Array.from(
      new Set([
        ...(emp.skills || []),
        ...(user.candidateProfile?.skills || []),
        ...(activeResume?.extractedData?.skills || []),
      ])
    ).filter(Boolean);

    const systemContext = `
You are Talentflow's Senior AI Career Mentor.
You are advising an active employee named ${user.fullName}.
Role / Designation: ${emp.jobTitle || 'Professional Specialist'} at ${emp.companyName || 'Talentflow Partner'}.
Current Level: ${emp.level || 'Mid-Level'} -> Target Level: ${emp.targetLevel || 'Senior Level'}.
Evidenced Domain Skills: ${allSkills.join(', ') || 'Domain Expertise'}.
Background Summary: ${activeResume?.extractedData?.summary || activeResume?.extractedData?.education?.[0]?.degree || 'Professional Experience'}.
Active Goals: ${goals.map((g) => g.title).join('; ') || 'None specified yet'}.
Active Projects: ${projects.map((p) => `${p.name} (${(p.techStack || []).join(', ')})`).join('; ') || 'None'}.

Instructions:
1. Provide concrete, domain-specific, and actionable career advice tailored to their exact level progression.
2. Recommend specific industry practices, architectures, or competencies matching their domain (whether Engineering, Finance, Data, or Design).
3. Be professional, supportive, and structured (use markdown bullet points and bold headings).
4. Never give generic boilerplate. Connect answers directly to their actual skills and role.
`;

    let advice;
    try {
      advice = await callGeminiCareerAssistant(query, systemContext);
    } catch (aiErr) {
      console.warn('Gemini career assistant fallback:', aiErr.message);
      advice = `### Career Growth Plan for ${user.fullName} (${emp.jobTitle || 'Specialist'} → ${emp.targetLevel || 'Senior Specialist'})

**1. Domain Competency & Architecture Ownership**
- Deepen mastery in your core competencies (${allSkills.slice(0, 4).join(', ') || 'core tools'}). Focus on scalability, efficiency, and governance.
- Establish best practices and standards for documentation and reproducible execution.

**2. High-Impact Projects & Verification**
- Deliver end-to-end milestones addressing business-critical challenges.
- Document and measure performance improvements (e.g. latency, accuracy, or ROI).

**3. Actionable Next Steps**
- Add a new Development Goal focused on **Advanced Mastery & Leadership**.
- Ship a project or case study demonstrating measurable impact.`;
    }

    return res.status(200).json({
      success: true,
      answer: advice,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Error in askCareerAssistant:', err);
    return res.status(500).json({ success: false, message: 'Career assistant service error.' });
  }
};

module.exports = {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  getPersonalProjects,
  createPersonalProject,
  updatePersonalProject,
  deletePersonalProject,
  getSkillMatrix,
  getDevelopmentHistory,
  askCareerAssistant,
};
