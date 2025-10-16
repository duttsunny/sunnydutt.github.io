// controllers/userController.js
// Handles registration, login, and profile

const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// POST /api/users/register
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, bloodGroup, allergies, diseases } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please provide name, email, and password');
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    bloodGroup: bloodGroup || '',
    allergies: allergies || '',
    diseases: diseases || '',
  });

  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    bloodGroup: user.bloodGroup,
    allergies: user.allergies,
    diseases: user.diseases,
    token: generateToken(user._id),
  });
});

// POST /api/users/login
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      bloodGroup: user.bloodGroup,
      allergies: user.allergies,
      diseases: user.diseases,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// GET /api/users/profile
const getProfile = asyncHandler(async (req, res) => {
  res.json(req.user);
});

module.exports = { registerUser, authUser, getProfile };
