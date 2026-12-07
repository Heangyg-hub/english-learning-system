'use strict';

const { Router } = require('express');
const multer = require('multer');
const authController = require('../controllers/auth.controller');
const {
  validate,
  registerValidation,
  loginValidation,
} = require('../validations/auth.validation');
const { protect } = require('../middleware/auth.middleware');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

const router = Router();

router.post('/register', registerValidation, validate, authController.register);
router.post('/login', loginValidation, validate, authController.login);
router.get('/me', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);
router.post('/avatar', protect, upload.single('avatar'), authController.uploadAvatar);

module.exports = router;

