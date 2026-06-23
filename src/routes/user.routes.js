const express = require('express');
const userController = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(authorize('Manager', 'Team Lead'), userController.getUsers);

router.route('/:id')
  .patch(authorize('Manager'), userController.updateUser);

module.exports = router;
