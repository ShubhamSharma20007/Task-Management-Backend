require('./config/env.js');
const connectDB = require('./config/database');

connectDB();

const app = require('./app');
const { default: mongoose } = require('mongoose');

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

const io = require('socket.io')(server, {
  cors: {
    origin: ['http://localhost:4200',process.env.FRONTEND_URL],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  }
});

require('./controllers/task.controller').setIo(io);

io.on('connection', (socket) => {
  if(process.env.NODE_ENV === 'development') {
    console.log('A user connected: ' + socket.id);
  }
  socket.on('disconnect', () => {
    if(process.env.NODE_ENV === 'development') {
      console.log('A user disconnected: ' + socket.id);
    }
  });
});

const gracefulShutdown = () => {
  console.log('Received kill signal, shutting down gracefully');
  server.close(() => {
    mongoose.connection.close();
    process.exit(0);
  });

  setTimeout(() => {
    process.exit(1);
  }, 10000);
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

process.on('unhandledRejection', (err) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
