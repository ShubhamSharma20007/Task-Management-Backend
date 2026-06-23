const mongoose = require('mongoose');
let connection = null;


const connectDB = async () => {
  if (connection) {
    console.log('Using existing database connection');
    return connection;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      maxPoolSize: 100,
      minPoolSize: 10,
    });
    connection = conn;
    console.log(`DB CONNECTED.... ${JSON.stringify({
      HOST:process.env.MONGODB_URI,
      DB_NAME:process.env.MONGODB_URI.split('/')[3],
    },null,2)}`);
    return connection;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
