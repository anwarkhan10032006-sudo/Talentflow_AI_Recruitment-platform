const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const {
  getCandidateOverview,
  getCandidateProfile,
  uploadProfilePhoto,
  deleteProfilePhoto,
  updateCandidateProfile,
} = require('../controllers/candidateOverviewController');
const { protect } = require('../middleware/auth');

// Multer configuration for candidate profile photographs
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/profiles');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `avatar-${req.user._id}-${Date.now()}${safeExt}`);
  },
});

const profileUpload = multer({
  storage: profileStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max for crystal-clear original photo quality
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Invalid image file format. Supported formats: JPG, JPEG, PNG, WEBP.'));
    }
  },
});

// Middleware to catch multer-specific errors gracefully
const handlePhotoUpload = (req, res, next) => {
  profileUpload.single('photo')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'Image size exceeds 10MB limit.' });
      }
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

router.get('/overview', protect, getCandidateOverview);
router.get('/profile', protect, getCandidateProfile);
router.put('/profile', protect, updateCandidateProfile);
router.post('/profile-photo', protect, handlePhotoUpload, uploadProfilePhoto);
router.delete('/profile-photo', protect, deleteProfilePhoto);

module.exports = router;
