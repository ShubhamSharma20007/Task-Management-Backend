const User = require('../models/User');
const AppError = require('../exceptions/AppError');

exports.getUsers = async (req, res, next) => {
  try {
    let query;

    if (req.user.role === 'Manager') {
      query = User.find();
    } else if (req.user.role === 'Team Lead') {
      query = User.find({ teamLead: req.user._id, role: 'Employee' });
    } else {
      return next(new AppError('Not authorized to access users', 403));
    }

    const users = await query.populate('teamLead', 'name email');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    // Only managers can reassign team leads or roles
    const userToUpdate = await User.findById(req.params.id);

    if (!userToUpdate) {
      return next(new AppError('User not found', 404));
    }

    const { role, teamLead } = req.body;

    if (role) userToUpdate.role = role;
    if (teamLead !== undefined) userToUpdate.teamLead = teamLead;

    await userToUpdate.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      data: userToUpdate,
    });
  } catch (error) {
    next(error);
  }
};
