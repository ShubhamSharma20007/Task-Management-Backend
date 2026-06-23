const express = require('express');
const router = express.Router();
const authRouter = require('./auth.routes');
const userRouter = require('./user.routes');
const taskRouter = require('./task.routes');

router.get('/', (_, res) => {
  res.end('##INDEX.js is trigger!!!!!!!!!!!');
});

const routers = [
  { path: '/auth', router: authRouter },
  { path: '/users', router: userRouter },
  { path: '/tasks', router: taskRouter },
];

routers.forEach(route => {
  router.use(route.path, route.router);
});

module.exports = router;
