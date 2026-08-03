const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    // Public sign-up: the client-chosen role ('student' or 'teacher') is honored
    // as-is. Teacher accounts get full course-management rights platform-wide.
    const user = await User.create({
      name,
      email,
      password,
      role: role === 'teacher' ? 'teacher' : 'student',
    });

    generateToken(res, user._id);

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // password has `select: false` on the schema, so it must be explicitly requested
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    generateToken(res, user._id);

    return res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc    Log out user by clearing the auth cookie
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = (req, res) => {
  res.cookie('jwt', '', {
    httpOnly: true,
    expires: new Date(0),
  });
  return res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get the currently authenticated user's profile
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = async (req, res) => {
  try {
    // req.user is attached by the `protect` middleware
    const user = await User.findById(req.user._id).populate('enrolledCourses', 'title description');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: 'Server error fetching current user', error: error.message });
  }
};

// @desc    Save the post-signup onboarding questionnaire answers (skippable)
// @route   PUT /api/auth/onboarding
// @access  Private
const updateOnboarding = async (req, res) => {
  try {
    const allowedFields =
      req.user.role === 'teacher'
        ? ['targetAgeRange', 'subjectExpertise', 'teachingStyle', 'experienceLevel']
        : ['focusArea', 'goalLessonsPerWeek', 'skillLevel', 'learningStyle'];

    const updates = { onboardingCompleted: true };
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[`preferences.${field}`] = req.body[field];
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      preferences: user.preferences,
      onboardingCompleted: user.onboardingCompleted,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error saving onboarding preferences', error: error.message });
  }
};

module.exports = { registerUser, loginUser, logoutUser, getCurrentUser, updateOnboarding };
