// routes/userRoutes.js
const express = require('express');
const { registerUser, authUser, getProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.get('/profile', protect, getProfile);

module.exports = router;
