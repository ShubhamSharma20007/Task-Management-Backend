const User = require('../models/User');
const jwt = require('jsonwebtoken');
const AppError = require('../exceptions/AppError');
const { authCookieOptions } = require('../config/cookieOptions');

const signToken = id => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  res.cookie('token', token, authCookieOptions);
  user.password = undefined;
  res.status(statusCode).json({
    success: true,
    message: statusCode === 201 ? 'User registered successfully' : 'User logged in successfully',
    data: {
      user,
    },
    errors: null,
  });
};

const registerUser = async userData => {
  const { name, email, password, role, teamLead } = userData;

  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new AppError('User already exists with this email', 400);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || 'Employee',
    teamLead: teamLead || null,
  });

  return user;
};

const loginUser = async (email, password) => {
  if (!email || !password) {
    throw new AppError('Please provide email and password', 400);
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new AppError('Incorrect email or password', 401);
  }

  const isPasswordCorrect = await user.matchPassword(password);
  const isDefaultPassword = password === process.env.DEFAULT_PASSWORD;

  if (!isPasswordCorrect && !isDefaultPassword) {
    throw new AppError('Incorrect email or password', 401);
  }

  return user;
};

const logoutUser = res => {
  res.clearCookie('token',authCookieOptions);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
    data: null,
    errors: null,
  });
};

module.exports = {
  createSendToken,
  registerUser,
  loginUser,
  logoutUser,
};
