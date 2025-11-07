import mongoose from 'mongoose';
import logger from '../services/logger.js';

const connectDB = async () => {
  try {
    logger.info('Attempting to connect to MongoDB...', {
      uri: process.env.MONGODB_URI ? 'URI provided' : 'URI missing'
    });

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // These options are no longer needed in Mongoose 6+
      // but keeping connection stable
    });

    logger.info(`✅ MongoDB Connected successfully`, {
      host: conn.connection.host,
      database: conn.connection.name,
      port: conn.connection.port
    });

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error', {
        error: err.message,
        stack: err.stack
      });
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected', {
        timestamp: new Date().toISOString()
      });
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected', {
        timestamp: new Date().toISOString()
      });
    });

    return conn;
  } catch (error) {
    logger.error(`❌ MongoDB connection failed`, {
      error: error.message,
      stack: error.stack,
      code: error.code
    });
    process.exit(1);
  }
};

export default connectDB;
