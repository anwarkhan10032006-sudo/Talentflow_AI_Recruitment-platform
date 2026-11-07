const { verifyToken } = require('../config/jwt');
const User = require('../models/User');

/**
 * Protect routes — verify JWT, attach user to req
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in to continue.',
    });
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found. Token may be invalid.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Contact support.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please log in again.',
    });
  }
};

/**
 * Authorize by role — checks user's roles array (multi-role support)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const hasRole = allowedRoles.some((role) => req.user.roles.includes(role));
    if (!hasRole) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your roles: ${req.user.roles.join(', ')}.`,
      });
    }

    next();
  };
};

/**
 * Optional auth — attaches user if token valid, continues regardless
 */
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return next();

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) req.user = user;
  } catch (_) {
    // ignore invalid token in optional paths
  }
  next();
};

/**
 * Require recruiter role and attach recruiter's organization context
 */
const requireRecruiter = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  const isRecruiter = req.user.roles.includes('recruiter') || req.user.roles.includes('admin');
  if (!isRecruiter) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Recruiter privileges required.',
    });
  }

  try {
    const Organization = require('../models/Organization');
    let orgId = req.user.organization || req.user.recruiterProfile?.organization;
    let org = null;

    if (orgId) {
      org = await Organization.findById(orgId);
    }

    if (!org) {
      org = await Organization.findOne({
        $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
      });
      if (org) {
        req.user.organization = org._id;
        if (req.user.recruiterProfile) {
          req.user.recruiterProfile.organization = org._id;
        }
        await req.user.save();
      }
    }

    req.organization = org;
    req.organizationId = org ? org._id : null;
    next();
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Organization verification failed.' });
  }
};

/**
 * Require active employee role and attach organization context
 */
const requireEmployee = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  const isEmployee = req.user.roles.includes('employee') || req.user.roles.includes('admin');
  if (!isEmployee) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Active Employee status required to access Employee Portal.',
    });
  }

  if (req.user.employeeProfile?.status && req.user.employeeProfile.status !== 'Active') {
    return res.status(403).json({
      success: false,
      message: 'Employee account is currently inactive. Contact your organization administrator.',
    });
  }

  const Organization = require('../models/Organization');
  let orgId = req.user.employeeProfile?.organization || null;
  let org = null;

  if (orgId) {
    try {
      org = await Organization.findById(orgId);
    } catch (_) {}
  }

  // Fallback to check if organization matches recruiter org if set
  if (!org && req.user.organization) {
    try {
      org = await Organization.findById(req.user.organization);
      if (org && req.user.employeeProfile) {
        req.user.employeeProfile.organization = org._id;
        await req.user.save();
      }
    } catch (_) {}
  }

  req.organization = org;
  req.organizationId = org ? org._id : (orgId || null);
  req.employeeProfile = req.user.employeeProfile || {};
  next();
};

module.exports = { protect, authorize, optionalAuth, requireRecruiter, requireEmployee };
