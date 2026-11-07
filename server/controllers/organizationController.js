const crypto = require('crypto');
const Organization = require('../models/Organization');
const User = require('../models/User');
const EmployeeInvitation = require('../models/EmployeeInvitation');
const Team = require('../models/Team');
const Application = require('../models/Application');

/**
 * GET /api/recruiter/organization
 * Get current recruiter's organization details, teams, and employee count.
 */
const getOrganization = async (req, res) => {
  try {
    const org = req.organization;
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization profile not found.' });
    }

    const [employees, teams, invitations] = await Promise.all([
      User.find({
        $or: [
          { organization: org._id },
          { 'employeeProfile.organization': org._id },
          { _id: { $in: org.members.map((m) => m.user) } },
        ],
      })
        .select('fullName email avatar roles employeeProfile createdAt')
        .lean(),
      Team.find({ organization: org._id })
        .populate('leader', 'fullName email avatar')
        .populate('members', 'fullName email avatar')
        .lean(),
      EmployeeInvitation.find({ organization: org._id, status: 'Pending' })
        .populate('invitedBy', 'fullName email')
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      organization: org,
      stats: {
        totalEmployees: employees.length,
        totalTeams: teams.length,
        pendingInvitations: invitations.length,
      },
      employees,
      teams,
      invitations,
    });
  } catch (err) {
    console.error('Error fetching organization:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve organization profile.' });
  }
};

/**
 * PUT /api/recruiter/organization
 * Update organization profile details
 */
const updateOrganization = async (req, res) => {
  try {
    const org = req.organization;
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization profile not found.' });
    }

    const { name, industry, size, website, location } = req.body;

    if (name) org.name = name.trim();
    if (industry) org.industry = industry;
    if (size) org.size = size;
    if (website !== undefined) org.website = website.trim();
    if (location) {
      org.location = {
        city: location.city || org.location.city,
        state: location.state || org.location.state,
        country: location.country || org.location.country,
      };
    }

    await org.save();

    return res.status(200).json({
      success: true,
      message: 'Organization profile updated successfully!',
      organization: org,
    });
  } catch (err) {
    console.error('Error updating organization:', err);
    return res.status(500).json({ success: false, message: 'Failed to update organization profile.' });
  }
};

/**
 * GET /api/recruiter/organization/employees
 * List all verified employees belonging to this organization.
 */
const getEmployees = async (req, res) => {
  try {
    const orgId = req.organizationId;
    if (!orgId) {
      return res.status(404).json({ success: false, message: 'Organization required.' });
    }

    const employees = await User.find({
      $or: [
        { organization: orgId },
        { 'employeeProfile.organization': orgId },
      ],
    })
      .select('fullName email avatar roles employeeProfile createdAt')
      .lean();

    return res.status(200).json({
      success: true,
      employees,
    });
  } catch (err) {
    console.error('Error in getEmployees:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve employee directory.' });
  }
};

/**
 * POST /api/recruiter/organization/invitations
 * Create secure employee invitation token with expiration.
 */
const inviteEmployee = async (req, res) => {
  try {
    const org = req.organization;
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization required.' });
    }

    const { email, fullName = '', department = 'Engineering', designation = 'Software Engineer', role = 'member' } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Invitee email address is required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user is already an employee in this organization
    const existingEmployee = await User.findOne({
      email: normalizedEmail,
      $or: [{ organization: org._id }, { 'employeeProfile.organization': org._id }],
    });

    if (existingEmployee) {
      return res.status(409).json({
        success: false,
        message: 'This user is already an active member of your organization.',
      });
    }

    // Check if active pending invitation already exists
    const existingInvitation = await EmployeeInvitation.findOne({
      organization: org._id,
      email: normalizedEmail,
      status: 'Pending',
    });

    if (existingInvitation) {
      return res.status(409).json({
        success: false,
        message: 'An active invitation is already pending for this email address.',
      });
    }

    // Generate secure cryptographic invitation token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days validity

    const invitation = await EmployeeInvitation.create({
      organization: org._id,
      email: normalizedEmail,
      fullName: fullName.trim(),
      role,
      department: department.trim(),
      designation: designation.trim(),
      token,
      invitedBy: req.user._id,
      expiresAt,
      status: 'Pending',
    });

    return res.status(201).json({
      success: true,
      message: `Invitation generated for ${normalizedEmail}!`,
      invitation: {
        id: invitation._id,
        email: invitation.email,
        role: invitation.role,
        department: invitation.department,
        designation: invitation.designation,
        expiresAt: invitation.expiresAt,
        invitationLink: `${process.env.CLIENT_URL || 'http://localhost:5173'}/register?invitation=${token}`,
      },
    });
  } catch (err) {
    console.error('Error inviting employee:', err);
    return res.status(500).json({ success: false, message: 'Failed to create employee invitation.' });
  }
};

/**
 * DELETE /api/recruiter/organization/invitations/:id
 * Revoke a pending employee invitation.
 */
const revokeInvitation = async (req, res) => {
  try {
    const org = req.organization;
    const { id } = req.params;

    const invitation = await EmployeeInvitation.findOne({
      _id: id,
      organization: org._id,
    });

    if (!invitation) {
      return res.status(404).json({ success: false, message: 'Invitation not found or unauthorized.' });
    }

    invitation.status = 'Revoked';
    await invitation.save();

    return res.status(200).json({
      success: true,
      message: 'Invitation revoked successfully.',
    });
  } catch (err) {
    console.error('Error revoking invitation:', err);
    return res.status(500).json({ success: false, message: 'Failed to revoke invitation.' });
  }
};

/**
 * POST /api/recruiter/organization/convert-candidate
 * Convert a hired candidate with an Accepted offer into an organization employee.
 */
const convertCandidateToEmployee = async (req, res) => {
  try {
    const org = req.organization;
    const { applicationId, department = 'Engineering', jobTitle, level = 'Mid-Level' } = req.body;

    const application = await Application.findOne({
      _id: applicationId,
    }).populate('candidate').populate('job');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application record not found.' });
    }

    if (application.status !== 'Accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only candidates with an Accepted job offer can be converted to employees.',
      });
    }

    const candidate = application.candidate;

    // Expand candidate roles to include 'employee'
    if (!candidate.roles.includes('employee')) {
      candidate.roles.push('employee');
    }

    candidate.organization = org._id;
    candidate.employeeProfile = {
      organization: org._id,
      jobTitle: jobTitle || application.job?.title || 'Software Engineer',
      department: department || application.job?.department || 'Engineering',
      companyName: org.name,
      experienceYears: candidate.candidateProfile?.experienceYears || 0,
      skills: candidate.candidateProfile?.skills || [],
      joinedAt: new Date(),
      level,
      onboardingCompleted: false,
    };

    await candidate.save();

    // Add to organization members if not already listed
    const isMember = org.members.some((m) => m.user.toString() === candidate._id.toString());
    if (!isMember) {
      org.members.push({
        user: candidate._id,
        role: 'member',
        joinedAt: new Date(),
      });
      await org.save();
    }

    return res.status(200).json({
      success: true,
      message: `Candidate ${candidate.fullName} successfully converted to employee!`,
      employee: {
        id: candidate._id,
        fullName: candidate.fullName,
        email: candidate.email,
        jobTitle: candidate.employeeProfile.jobTitle,
        department: candidate.employeeProfile.department,
      },
    });
  } catch (err) {
    console.error('Error converting candidate to employee:', err);
    return res.status(500).json({ success: false, message: 'Failed to convert candidate to employee.' });
  }
};

/**
 * GET /api/recruiter/organization/teams
 * List all teams within the organization.
 */
const getTeams = async (req, res) => {
  try {
    const orgId = req.organizationId;
    const teams = await Team.find({ organization: orgId })
      .populate('leader', 'fullName email avatar')
      .populate('members', 'fullName email avatar')
      .lean();

    return res.status(200).json({ success: true, teams });
  } catch (err) {
    console.error('Error fetching teams:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve organization teams.' });
  }
};

/**
 * POST /api/recruiter/organization/teams
 * Create a new team within the organization.
 */
const createTeam = async (req, res) => {
  try {
    const org = req.organization;
    const { name, department = 'Engineering', description = '', leaderId, memberIds = [], projects = [] } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Team name is required.' });
    }

    const newTeam = await Team.create({
      organization: org._id,
      name: name.trim(),
      department: department.trim(),
      description: description.trim(),
      leader: leaderId || undefined,
      members: Array.isArray(memberIds) ? memberIds : [],
      projects: Array.isArray(projects) ? projects : [],
    });

    const populated = await Team.findById(newTeam._id)
      .populate('leader', 'fullName email avatar')
      .populate('members', 'fullName email avatar');

    return res.status(201).json({
      success: true,
      message: `Team "${newTeam.name}" created successfully!`,
      team: populated,
    });
  } catch (err) {
    console.error('Error creating team:', err);
    return res.status(500).json({ success: false, message: err.message || 'Failed to create team.' });
  }
};

/**
 * PUT /api/recruiter/organization/teams/:id
 * Update an existing team.
 */
const updateTeam = async (req, res) => {
  try {
    const orgId = req.organizationId;
    const { id } = req.params;

    const team = await Team.findOne({ _id: id, organization: orgId });
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found or unauthorized.' });
    }

    const { name, department, description, leaderId, memberIds, projects, responsibilities } = req.body;

    if (name) team.name = name.trim();
    if (department) team.department = department.trim();
    if (description !== undefined) team.description = description.trim();
    if (leaderId !== undefined) team.leader = leaderId || undefined;
    if (memberIds !== undefined) team.members = memberIds;
    if (projects !== undefined) team.projects = projects;
    if (responsibilities !== undefined) team.responsibilities = responsibilities;

    await team.save();

    const populated = await Team.findById(team._id)
      .populate('leader', 'fullName email avatar')
      .populate('members', 'fullName email avatar');

    return res.status(200).json({
      success: true,
      message: `Team "${team.name}" updated successfully!`,
      team: populated,
    });
  } catch (err) {
    console.error('Error updating team:', err);
    return res.status(500).json({ success: false, message: 'Failed to update team.' });
  }
};

module.exports = {
  getOrganization,
  updateOrganization,
  getEmployees,
  inviteEmployee,
  revokeInvitation,
  convertCandidateToEmployee,
  getTeams,
  createTeam,
  updateTeam,
};
