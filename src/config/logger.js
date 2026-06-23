const morgan = require('morgan')
const logger = require('../middleware/logger.middleware')

const stream = {
  write: message => logger.info(message.trim()),
};
const morganMiddleware = morgan('combined', { stream: stream });
module.exports=morganMiddleware
