/**
 * Audio Mind Backend Server
 * 
 * Express.js server for handling audio transcription requests using OpenAI Whisper.
 * Provides RESTful API endpoints for uploading audio files, managing transcripts,
 * and integrating with Python-based Whisper AI for speech-to-text conversion.
 * 
 * @module server
 * @requires express
 * @requires cors
 * @requires dotenv
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import connectDB from './src/config/database.js';
import logger, { requestLogger } from './src/services/logger.js';

// Load environment variables from .env file
dotenv.config();

// Establish MongoDB connection
connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure temporary upload directory exists for storing audio files
// This directory is used by multer to temporarily store uploaded files
// before they are processed by Whisper and then deleted
const uploadDir = process.env.UPLOAD_DIR || './tmp/uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  logger.info(`Created upload directory: ${uploadDir}`);
}

// Middleware configuration
app.use(cors()); // Enable Cross-Origin Resource Sharing for frontend access
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded request bodies
app.use(requestLogger); // Log all incoming requests with Winston

/**
 * Health check endpoint
 * Used to verify that the server is running and responsive
 * 
 * @route GET /health
 * @returns {Object} 200 - Server status information
 * @returns {string} status - Always "ok" when server is running
 * @returns {string} message - Confirmation message
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Audio Mind API is running' });
});

// Import routes
import transcriptRoutes from './src/routes/transcripts.js';

// Mount API routes under /api prefix
// All transcript-related endpoints are accessible at /api/*
app.use('/api', transcriptRoutes);

// Import error handlers
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js';

// Error handling middleware (must be registered last)
// notFoundHandler catches requests to undefined routes
// errorHandler provides centralized error handling for all routes
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Start the Express server
 * Listens on the configured PORT and logs startup information
 */
app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`📁 Upload directory: ${uploadDir}`);
});

export default app;
