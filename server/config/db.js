const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/saas-platform';

    if (process.env.NODE_ENV !== 'production' && mongoUri.includes('localhost')) {
      mongod = await MongoMemoryServer.create();
      const uri = await mongod.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB connected (in-memory): ${conn.connection.host}`);
      return;
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
