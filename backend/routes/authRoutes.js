const express = require('express');
const { registerUser, loginUser, logoutUser, getCurrentUser, updateOnboarding } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', protect, logoutUser);
router.get('/me', protect, getCurrentUser);
router.put('/onboarding', protect, updateOnboarding);

module.exports = router;
