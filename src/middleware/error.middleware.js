const AppError = require('../exceptions/AppError');

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (err.code === 11000) {
    const message = `Duplicate field value entered. Please use another value!`;
    err = new AppError(message, 400);
  }


  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(el => el.message);
    const message = `Invalid input data. ${errors.join('. ')}`;
    err = new AppError(message, 400);
  }


  if (err.name === 'JsonWebTokenError') {
    err = new AppError('Invalid token. Please log in again!', 401);
  }
  if (err.name === 'TokenExpiredError') {
    err = new AppError('Your token has expired! Please log in again.', 401);
  }

  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err,
      stack: err.stack,
      data: null,
    });
  } else {
    if (err.isOperational) {
      res.status(err.statusCode).json({
        success: false,
        message: err.message,
        data: null,
        errors: err.message,
      });
    } else {

      console.error('ERROR', err);
      res.status(500).json({
        success: false,
        message: 'Something went very wrong!',
        data: null,
        errors: 'Internal Server Error',
      });
    }
  }
};

module.exports = errorHandler;
