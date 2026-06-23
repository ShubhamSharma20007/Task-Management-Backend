const path = require('path');
const dotenv = require('dotenv');

const NODE_ENV = process.env.NODE_ENV || 'local';

const envFile = {
  production: '.env.production',
  local: '.env.local',
  development: '.env.local',
  default: '.env',
}[NODE_ENV];


const result = dotenv.config({
  path: path.resolve(process.cwd(), envFile),
});

// if (result.error) {
//   console.error(`Failed to load ${envFile}`);
//   process.exit(1);
// }
