const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const errorHandler = require('./middleware/error.middleware');
const router = require('./routes');
const prettyMilliseconds = require('pretty-ms').default

const morganMiddleware = require('./config/logger');
const app = express();
app.use(express.static('public'));
app.use(helmet());
app.use(compression());

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:4200', process.env.FRONTEND_URL],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(morganMiddleware)



const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 1000,
  message: {
    status: 429,
    error: 'Too Many Requests',
    message: 'You have exceeded your request limit. Please try again after 15 minutes.',
  },
});


app.get('/health', (req, res) => {
  return res.status(200).json({
    status: 'UP',
    uptime: prettyMilliseconds(process.uptime() * 1000),
    timestamp: Date.now(),
  });
});

app.use('/api', limiter);
app.use('/api/v1', router);

app.use(errorHandler);

module.exports = app;

