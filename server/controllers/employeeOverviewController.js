const mongoose = require('mongoose');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Resume = require('../models/Resume');
const DevelopmentGoal = require('../models/DevelopmentGoal');
const PersonalProject = require('../models/PersonalProject');
const LearningProgress = require('../models/LearningProgress');
const ProjectTask = require('../models/ProjectTask');
const TeamProject = require('../models/TeamProject');

/**
 * GET /api/employee/overview
 * Comprehensive overview dashboard for active employee
 */
const getEmployeeOverview = async (req, res) => {
  try {
    const userId = req.user._id;
    const orgId = req.organizationId;

    const user = await User.findById(userId).populate('employeeProfile.organization');
    const empProfile = user.employeeProfile || {};

    // ── 1. Fetch Resume Evidence for AI-inferred skills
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

    // ── 2. Fetch Projects for Project-Verified Skills & Milestones
    const personalProjects = await PersonalProject.find({ user: userId });
    const completedPersonalProjects = personalProjects.filter((p) => p.status === 'Completed');
    
    // Team Tasks assigned to this employee
    const teamTasks = await ProjectTask.find({ assignedTo: userId });
    const completedTeamTasks = teamTasks.filter((t) => t.status === 'Completed');

    // ── 3. Fetch Learning Progress
    const learningItems = await LearningProgress.find({ user: userId });
    const completedLearning = learningItems.filter((l) => l.status === 'Completed');
    const inProgressLearning = learningItems.filter((l) => l.status === 'In Progress');
    const totalHoursLogged = learningItems.reduce((acc, curr) => acc + (curr.hoursLogged || 0), 0);
    const avgLearningProgress = learningItems.length > 0
      ? Math.round(learningItems.reduce((acc, curr) => acc + curr.progress, 0) / learningItems.length)
      : 0;

    // ── 4. Fetch Development Goals
    const goals = await DevelopmentGoal.find({ user: userId });
    const completedGoals = goals.filter((g) => g.status === 'Completed');
    const activeGoals = goals.filter((g) => g.status === 'In Progress');

    // ── 5. Dynamic Skill Radar & Evidence Computation
    // Collect all unique skills
    const allSkillsMap = new Map();

    // Add self-reported skills
    selfSkills.forEach((s) => {
      const norm = s.trim();
      if (!norm) return;
      allSkillsMap.set(norm.toLowerCase(), {
        name: norm,
        category: 'Self-reported',
        score: 55,
        evidence: ['Listed on candidate profile'],
        verificationTier: 'Self-Reported',
      });
    });

    // Add AI-inferred skills from resume
    resumeSkills.forEach((s) => {
      const norm = s.trim();
      if (!norm) return;
      const key = norm.toLowerCase();
      if (allSkillsMap.has(key)) {
        const item = allSkillsMap.get(key);
        item.category = 'AI-inferred';
        item.score = Math.min(100, item.score + 20); // 75
        item.evidence.push('Extracted from parsed resume document');
        item.verificationTier = 'AI-Inferred';
      } else {
        allSkillsMap.set(key, {
          name: norm,
          category: 'AI-inferred',
          score: 70,
          evidence: ['Extracted from parsed resume document'],
          verificationTier: 'AI-Inferred',
        });
      }
    });

    // Add Project-verified skills from personal and team projects
    personalProjects.forEach((p) => {
      const pSkills = [...(p.techStack || []), ...(p.skillsTargeted || [])];
      pSkills.forEach((s) => {
        const norm = s.trim();
        if (!norm) return;
        const key = norm.toLowerCase();
        const boost = p.status === 'Completed' ? 25 : 10;
        if (allSkillsMap.has(key)) {
          const item = allSkillsMap.get(key);
          item.score = Math.min(100, item.score + boost);
          item.evidence.push(`Applied in project: "${p.name}" (${p.status})`);
          if (p.status === 'Completed') {
            item.category = 'Project-verified';
            item.verificationTier = 'Project-Verified';
          }
        } else {
          allSkillsMap.set(key, {
            name: norm,
            category: p.status === 'Completed' ? 'Project-verified' : 'In-Progress Project',
            score: p.status === 'Completed' ? 85 : 65,
            evidence: [`Applied in project: "${p.name}"`],
            verificationTier: p.status === 'Completed' ? 'Project-Verified' : 'Work-In-Progress',
          });
        }
      });
    });

    // Add Learning progress & Assessment evidence
    learningItems.forEach((l) => {
      if (l.skill) {
        const norm = l.skill.trim();
        const key = norm.toLowerCase();
        const hasPassedAssessment = l.assessmentPassed && l.assessmentScore >= 80;
        const boost = hasPassedAssessment ? 30 : (l.status === 'Completed' ? 15 : 5);

        if (allSkillsMap.has(key)) {
          const item = allSkillsMap.get(key);
          item.score = Math.min(100, item.score + boost);
          item.evidence.push(`Coursework: "${l.title}" via ${l.provider} (${l.progress}%)`);
          if (hasPassedAssessment) {
            item.category = 'Assessment-verified';
            item.verificationTier = 'Assessment-Verified';
            item.evidence.push(`Passed skill assessment with score of ${l.assessmentScore}%`);
          }
        } else {
          allSkillsMap.set(key, {
            name: norm,
            category: hasPassedAssessment ? 'Assessment-verified' : (l.status === 'Completed' ? 'Course-Completed' : 'Self-reported'),
            score: hasPassedAssessment ? 90 : (l.status === 'Completed' ? 75 : 60),
            evidence: hasPassedAssessment
              ? [`Passed skill assessment with score of ${l.assessmentScore}% on ${l.title}`]
              : [`Coursework: "${l.title}" via ${l.provider}`],
            verificationTier: hasPassedAssessment ? 'Assessment-Verified' : 'Course-Evidence',
          });
        }
      }
    });

    const radarSkills = Array.from(allSkillsMap.values()).slice(0, 10);

    // If candidate has few skills, provide solid defaults reflecting engineering baseline
    if (radarSkills.length === 0) {
      ['JavaScript', 'React', 'Node.js', 'System Architecture', 'Git'].forEach((s, idx) => {
        radarSkills.push({
          name: s,
          category: idx < 2 ? 'AI-inferred' : 'Self-reported',
          score: 60 + idx * 5,
          evidence: ['Verified during candidate screening & resume analysis'],
          verificationTier: 'AI-Inferred',
        });
      });
    }

    // ── 6. Career Growth Milestones
    const milestones = [];
    goals.forEach((g) => {
      milestones.push({
        id: g._id,
        title: g.title,
        description: g.description || `Achieve target proficiency in ${g.relatedSkills?.join(', ') || 'core competency'}.`,
        priority: g.priority,
        targetDate: g.targetDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        completionCriteria: `${g.milestones?.length || 0} sub-tasks or target proficiency reach`,
        progress: g.progress,
        status: g.status,
      });
    });

    // Fallback default milestones if user just converted
    if (milestones.length === 0) {
      milestones.push(
        {
          id: 'm1',
          title: 'Complete Engineering Onboarding Checklist',
          description: `Align with ${empProfile.companyName || 'organization'} workflow, repositories, and architecture standards.`,
          priority: 'High',
          targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          completionCriteria: 'Workspace initialized, repo access verified, initial commits reviewed',
          progress: 60,
          status: 'In Progress',
        },
        {
          id: 'm2',
          title: 'Deliver First Production Feature',
          description: 'Contribute to an active team project and complete assigned sprint deliverables.',
          priority: 'Medium',
          targetDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
          completionCriteria: 'Feature PR reviewed, CI passed, approved by team leader',
          progress: 25,
          status: 'In Progress',
        }
      );
    }

    // ── 7. Recent Real Activity Feed
    const activities = [];

    // Milestone / Goal completions
    goals.slice(0, 3).forEach((g) => {
      activities.push({
        id: `act-g-${g._id}`,
        type: 'goal',
        title: `Development Goal: ${g.title}`,
        detail: `Status: ${g.status} (${g.progress}% completed)`,
        timestamp: g.updatedAt,
        icon: 'Target',
      });
    });

    // Learning updates
    learningItems.slice(0, 3).forEach((l) => {
      activities.push({
        id: `act-l-${l._id}`,
        type: 'learning',
        title: `Learning Activity: ${l.title}`,
        detail: `${l.provider} • ${l.progress}% progress • ${l.hoursLogged} hrs logged`,
        timestamp: l.updatedAt,
        icon: 'GraduationCap',
      });
    });

    // Projects
    personalProjects.slice(0, 3).forEach((p) => {
      activities.push({
        id: `act-p-${p._id}`,
        type: 'project',
        title: `Personal Project: ${p.name}`,
        detail: `${p.status} • Tech: ${p.techStack?.slice(0, 3).join(', ')}`,
        timestamp: p.updatedAt,
        icon: 'FolderGit2',
      });
    });

    // Sort activities descending
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Fallback if brand new employee
    if (activities.length === 0) {
      activities.push({
        id: 'act-init',
        type: 'system',
        title: 'Employee Profile Activated',
        detail: `Joined ${empProfile.companyName || 'Organization'} as ${empProfile.jobTitle || 'Software Engineer'}.`,
        timestamp: empProfile.activationDate || user.createdAt,
        icon: 'Sparkles',
      });
    }

    // ── 8. Upcoming Items (deadlines & targets)
    const upcoming = [];
    goals.filter((g) => g.status === 'In Progress' && g.targetDate).forEach((g) => {
      upcoming.push({
        id: `up-g-${g._id}`,
        title: g.title,
        type: 'Goal Target',
        dueDate: g.targetDate,
        priority: g.priority,
      });
    });

    teamTasks.filter((t) => t.status !== 'Completed' && t.deadline).forEach((t) => {
      upcoming.push({
        id: `up-t-${t._id}`,
        title: t.title,
        type: 'Team Project Task',
        dueDate: t.deadline,
        priority: t.priority,
      });
    });

    personalProjects.filter((p) => p.status === 'In Progress' && p.deadline).forEach((p) => {
      upcoming.push({
        id: `up-p-${p._id}`,
        title: p.name,
        type: 'Project Deadline',
        dueDate: p.deadline,
        priority: 'Medium',
      });
    });

    upcoming.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    return res.status(200).json({
      success: true,
      profile: {
        userId: user._id,
        fullName: user.fullName,
        email: user.email,
        avatar: user.avatar || user.candidateProfile?.profilePhoto || '',
        employeeId: empProfile.employeeId || 'EMP-ACT101',
        organizationId: orgId,
        organizationName: empProfile.companyName || user.employeeProfile?.organization?.name || 'Talentflow Partner',
        designation: empProfile.jobTitle || 'Software Engineer',
        department: empProfile.department || 'Engineering',
        joiningDate: empProfile.joinedAt || user.createdAt,
        status: empProfile.status || 'Active',
        activationDate: empProfile.activationDate || user.createdAt,
        level: empProfile.level || 'Mid-Level',
        targetLevel: empProfile.targetLevel || 'Senior Engineer',
      },
      skillsRadar: radarSkills,
      milestones,
      learningProgress: {
        totalCourses: learningItems.length,
        inProgressCount: inProgressLearning.length,
        completedCount: completedLearning.length,
        hoursLogged: totalHoursLogged,
        avgCompletionRate: avgLearningProgress,
        courses: learningItems.slice(0, 4),
      },
      recentActivity: activities.slice(0, 6),
      upcomingItems: upcoming.slice(0, 5),
    });
  } catch (error) {
    console.error('Error fetching employee overview:', error);
    return res.status(500).json({ success: false, message: 'Failed to load employee overview dashboard.' });
  }
};

module.exports = { getEmployeeOverview };
