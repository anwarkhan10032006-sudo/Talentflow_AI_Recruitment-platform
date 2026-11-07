const User = require('../models/User');
const Organization = require('../models/Organization');
const { generateToken } = require('../config/jwt');

// ─────────────────────────────────────────────
// POST /api/auth/register
// ─────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      role = 'candidate',
      // Recruiter extras
      companyName,
      designation,
    } = req.body;

    // ── Validation
    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and password are required.',
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }
    const validRoles = ['candidate', 'recruiter', 'employee'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}.`,
      });
    }

    // ── Check if account already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });

    if (existingUser) {
      // ── EXISTING ACCOUNT: Activate an additional role without a new account
      if (existingUser.roles.includes(role)) {
        return res.status(409).json({
          success: false,
          message: `An account with this email already exists and already has the '${role}' role.`,
          existingRoles: existingUser.roles,
        });
      }

      // Activate a new role on the existing account
      existingUser.roles.push(role);
      existingUser.activeRole = role;

      // Populate role-specific profile data & organization membership
      if (role === 'recruiter' && companyName) {
        let org = await Organization.findOne({
          name: new RegExp(`^${companyName.trim()}$`, 'i'),
        });
        if (!org) {
          org = await Organization.create({
            name: companyName.trim(),
            owner: existingUser._id,
            members: [{ user: existingUser._id, role: 'owner' }],
          });
        } else {
          // If already exists, add as recruiter member if not already added
          const alreadyMember = org.members.some((m) => m.user.toString() === existingUser._id.toString());
          if (!alreadyMember) {
            org.members.push({ user: existingUser._id, role: 'recruiter' });
            await org.save();
          }
        }

        existingUser.recruiterProfile = {
          ...existingUser.recruiterProfile.toObject?.() || {},
          organization: org._id,
          companyName: companyName.trim(),
          designation: designation || 'Talent Acquisition Partner',
        };
      }

      if (role === 'employee') {
        // Independent employee: organization remains null
        existingUser.employeeProfile = {
          ...existingUser.employeeProfile.toObject?.() || {},
          organization: null,
          employeeId: `TF-${Math.floor(1000 + Math.random() * 9000)}`,
          joinedAt: new Date(),
        };
      }

      await existingUser.save();

      const token = generateToken({ id: existingUser._id, roles: existingUser.roles });
      return res.status(200).json({
        success: true,
        message: `'${role}' role activated on your existing Talentflow account.`,
        token,
        user: existingUser.toPublicJSON(),
      });
    }

    // ── NEW USER: Create account
    const userData = {
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password,
      roles: [role],
      activeRole: role,
    };

    const user = new User(userData);

    // Build role-specific profiles & organization membership
    if (role === 'recruiter') {
      let orgId = null;
      if (companyName) {
        let org = await Organization.findOne({
          name: new RegExp(`^${companyName.trim()}$`, 'i'),
        });
        if (!org) {
          org = await Organization.create({
            name: companyName.trim(),
            owner: user._id,
            members: [{ user: user._id, role: 'owner' }],
          });
        } else {
          org.members.push({ user: user._id, role: 'recruiter' });
          await org.save();
        }
        orgId = org._id;
      }

      user.recruiterProfile = {
        organization: orgId,
        companyName: companyName ? companyName.trim() : '',
        designation: designation || 'Talent Acquisition Partner',
      };
    }

    if (role === 'employee') {
      // Independent employee has NO organization membership by default
      user.employeeProfile = {
        organization: null,
        employeeId: `TF-${Math.floor(1000 + Math.random() * 9000)}`,
        joinedAt: new Date(),
      };
    }

    await user.save();

    const token = generateToken({ id: user._id, roles: user.roles });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Welcome to Talentflow!',
      token,
      user: user.toPublicJSON(),
    });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration.',
    });
  }
};

// ─────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    // Fetch user including password for comparison
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'No account found with this email. Please register first.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Contact support for assistance.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password. Please try again.',
      });
    }

    // If a specific role was requested, validate the user has it
    if (role) {
      if (!user.roles.includes(role)) {
        return res.status(403).json({
          success: false,
          message: `Your account does not have the '${role}' role. Your current roles: ${user.roles.join(', ')}.`,
          availableRoles: user.roles,
        });
      }
      // Set the active context to the requested portal
      user.activeRole = role;
      await user.save({ validateBeforeSave: false });
    }

    const token = generateToken({ id: user._id, roles: user.roles });

    // Return without password
    const userPublic = user.toPublicJSON();

    return res.status(200).json({
      success: true,
      message: 'Login successful. Welcome back!',
      token,
      user: userPublic,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during login.',
    });
  }
};

// ─────────────────────────────────────────────
// POST /api/auth/logout
// ─────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    // In stateless JWT authentication, the client discards the token.
    // The server provides this endpoint to clear any session cookies and acknowledge signout.
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/auth/me
// ─────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.status(200).json({ success: true, user: user.toPublicJSON() });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// PUT /api/auth/profile
// ─────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const allowed = [
      'fullName', 'avatar',
      'candidateProfile', 'recruiterProfile', 'employeeProfile',
    ];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toPublicJSON(),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// PUT /api/auth/switch-role
// ─────────────────────────────────────────────
const switchRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.user._id);

    if (!user.roles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: `You do not have the '${role}' role on your account.`,
        availableRoles: user.roles,
      });
    }

    user.activeRole = role;
    await user.save({ validateBeforeSave: false });

    const token = generateToken({ id: user._id, roles: user.roles });

    return res.status(200).json({
      success: true,
      message: `Switched to ${role} workspace.`,
      token,
      user: user.toPublicJSON(),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { register, login, logout, getMe, updateProfile, switchRole };
