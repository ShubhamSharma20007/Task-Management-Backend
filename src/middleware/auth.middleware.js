const jwt = require('jsonwebtoken');
const AppError = require('../exceptions/AppError');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return next(new AppError('Not authorized to access this route', 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).lean();

    if (!req.user) {
      return next(new AppError('The user belonging to this token does no longer exist.', 401));
    }

    next();
  } catch (err) {
    return next(new AppError('Not authorized to access this route', 401));
  }
};

module.exports = { protect };
