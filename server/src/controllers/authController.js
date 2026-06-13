const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const RefreshToken = require('../models/RefreshToken');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// ─── Helpers ────────────────────────────────────────────────────────────────

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m' }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id, type: 'refresh' },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
  );
};

// ─── POST /auth/register ────────────────────────────────────────────────────

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, profileData } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict('Email is already registered');
  }

  // Create user and profile in sequence; clean up user if profile fails
  let user;
  try {
    user = await User.create({ name, email, password, role });

    if (role === 'student') {
      await Student.create({
        userId: user._id,
        rollNumber: profileData.rollNumber,
        department: profileData.department,
        semester: profileData.semester,
        cgpa: profileData.cgpa,
        phone: profileData.phone || '',
        address: profileData.address || '',
      });
    } else if (role === 'company') {
      await Company.create({
        userId: user._id,
        companyName: profileData.companyName,
        website: profileData.website || '',
        description: profileData.description || '',
        phone: profileData.phone || '',
        address: profileData.address || '',
      });
    }
  } catch (error) {
    // Roll back user if profile creation fails
    if (user) await User.findByIdAndDelete(user._id);
    throw error;
  }

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshTokenValue = generateRefreshToken(user);

  // Store refresh token in DB
  const refreshExpiresIn = 7 * 24 * 60 * 60 * 1000; // 7 days
  await RefreshToken.create({
    userId: user._id,
    token: refreshTokenValue,
    expiresAt: new Date(Date.now() + refreshExpiresIn),
  });

  return ApiResponse.success(res, {
    message: 'Registration successful',
    statusCode: 201,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      accessToken,
      refreshToken: refreshTokenValue,
    },
  });
});

// ─── POST /auth/login ───────────────────────────────────────────────────────

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user with password
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('Your account has been deactivated');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshTokenValue = generateRefreshToken(user);

  // Store refresh token in DB
  const refreshExpiresIn = 7 * 24 * 60 * 60 * 1000;
  await RefreshToken.create({
    userId: user._id,
    token: refreshTokenValue,
    expiresAt: new Date(Date.now() + refreshExpiresIn),
  });

  return ApiResponse.success(res, {
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      accessToken,
      refreshToken: refreshTokenValue,
    },
  });
});

// ─── POST /auth/refresh ─────────────────────────────────────────────────────

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    throw ApiError.badRequest('Refresh token is required');
  }

  // Verify JWT
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  // Ensure only refresh tokens can be used here
  if (decoded.type !== 'refresh') {
    throw ApiError.unauthorized('Invalid token type');
  }

  // Check DB
  const storedToken = await RefreshToken.findOne({
    token: refreshToken,
    isRevoked: false,
  });

  if (!storedToken) {
    throw ApiError.unauthorized('Refresh token has been revoked');
  }

  // Revoke old token
  storedToken.isRevoked = true;
  await storedToken.save();

  // Find user
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('User not found or deactivated');
  }

  // Generate new tokens
  const newAccessToken = generateAccessToken(user);
  const newRefreshTokenValue = generateRefreshToken(user);

  const refreshExpiresIn = 7 * 24 * 60 * 60 * 1000;
  await RefreshToken.create({
    userId: user._id,
    token: newRefreshTokenValue,
    expiresAt: new Date(Date.now() + refreshExpiresIn),
  });

  return ApiResponse.success(res, {
    message: 'Token refreshed',
    data: {
      accessToken: newAccessToken,
      refreshToken: newRefreshTokenValue,
    },
  });
});

// ─── POST /auth/logout ──────────────────────────────────────────────────────

const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    await RefreshToken.findOneAndUpdate(
      { token: refreshToken },
      { isRevoked: true }
    );
  }

  return ApiResponse.success(res, { message: 'Logged out successfully' });
});

// ─── GET /auth/me ───────────────────────────────────────────────────────────

const getMe = asyncHandler(async (req, res) => {
  let profile = null;

  if (req.user.role === 'student') {
    profile = await Student.findOne({ userId: req.user._id });
  } else if (req.user.role === 'company') {
    profile = await Company.findOne({ userId: req.user._id });
  }

  return ApiResponse.success(res, {
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        isActive: req.user.isActive,
        createdAt: req.user.createdAt,
      },
      profile,
    },
  });
});

module.exports = { register, login, refresh, logout, getMe };
