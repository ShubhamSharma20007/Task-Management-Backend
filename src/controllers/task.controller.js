const Task = require('../models/Task');
const AppError = require('../exceptions/AppError');

let ioInstance;
exports.setIo = (io) => {
  ioInstance = io;
};

exports.createTask = async (req, res, next) => {
  try {
    const { title, description, assignedTo } = req.body;
    let finalAssignee = assignedTo;

    if (req.user.role === 'Employee') {
      finalAssignee = req.user._id;
    } else if (req.user.role === 'Team Lead'){}

    const task = await Task.create({
      title,
      description,
      createdBy: req.user._id,
      assignedTo: finalAssignee || req.user._id,
    });

    const populatedTask = await Task.findById(task._id).populate('assignedTo createdBy', 'name email role');

    if (ioInstance) {
      ioInstance.emit('taskCreated', populatedTask);
    }

    res.status(201).json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    next(error);
  }
};

exports.getTasks = async (req, res, next) => {
  try {
    let query = {};
    const { status } = req.query;
    if (status) query.status = status;

    if (req.user.role === 'Manager') {
    } else if (req.user.role === 'Team Lead') {
      const User = require('../models/User');
      const teamMembers = await User.find({ teamLead: req.user._id }).select('_id');
      const memberIds = teamMembers.map(u => u._id);
      memberIds.push(req.user._id); // Include themselves

      query.$or = [
        { assignedTo: { $in: memberIds } },
        { createdBy: req.user._id }
      ];
    } else {
      query.assignedTo = req.user._id;
    }

    const tasks = await Task.find(query).populate('assignedTo createdBy', 'name email role').sort('-createdAt');

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return next(new AppError('Task not found', 404));
    }

    if (req.user.role === 'Employee' && task.assignedTo.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to update this task', 403));
    }
    if (req.user.role === 'Team Lead') {
      const User = require('../models/User');
      const assignedUser = await User.findById(task.assignedTo);
      if (task.assignedTo.toString() !== req.user._id.toString() && (!assignedUser || assignedUser.teamLead?.toString() !== req.user._id.toString())) {
         return next(new AppError('Not authorized to update this task', 403));
      }
    }

    const { title, description, status, assignedTo } = req.body;

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (assignedTo && req.user.role !== 'Employee') task.assignedTo = assignedTo;

    await task.save();

    const populatedTask = await Task.findById(task._id).populate('assignedTo createdBy', 'name email role');

    if (ioInstance) {
      ioInstance.emit('taskUpdated', populatedTask);
    }

    res.status(200).json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return next(new AppError('Task not found', 404));
    }

    if (req.user.role === 'Employee' && task.createdBy.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to delete this task', 403));
    }
    
    if (req.user.role === 'Team Lead') {
       const User = require('../models/User');
       const assignedUser = await User.findById(task.assignedTo);
       if (task.assignedTo.toString() !== req.user._id.toString() && (!assignedUser || assignedUser.teamLead?.toString() !== req.user._id.toString())) {
          return next(new AppError('Not authorized to delete this task', 403));
       }
    }

    await task.deleteOne();

    if (ioInstance) {
      ioInstance.emit('taskDeleted', req.params.id);
    }

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
