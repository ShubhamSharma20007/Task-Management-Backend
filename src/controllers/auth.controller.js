const authService = require('../services/auth.service');

exports.register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);
    authService.createSendToken(user, 201, res);
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await authService.loginUser(email, password);
    authService.createSendToken(user, 200, res);
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    authService.logoutUser(res);
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'User data retrieved',
      data: {
        user: req.user,
      },
      errors: null,
    });
  } catch (error) {
    next(error);
  }
};
