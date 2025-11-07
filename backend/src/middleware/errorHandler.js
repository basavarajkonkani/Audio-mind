/**
 * Error Handling Middleware
 * 
 * Centralized error handling for the Express application.
 * Catches and processes different types of errors (Multer, Mongoose, custom)
 * and returns appropriate HTTP responses with descriptive error messages.
 * 
 * @module middleware/errorHandler
 * @requires multer
 * @requires ../services/logger
 */

import multer from 'multer';
import logger from '../services/logger.js';

/**
 * Centralized Error Handler Middleware
 * 
 * Processes all errors thrown in the application and returns appropriate
 * HTTP responses. Logs comprehensive error details for debugging.
 * 
 * Error Types Handled:
 * - Multer errors (file upload issues)
 * - File format validation errors
 * - Mongoose validation errors
 * - Mongoose cast errors (invalid ObjectId)
 * - Generic application errors
 * 
 * @function errorHandler
 * @param {Error} err - The error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {Object} JSON response with error details
 */
export const errorHandler = (err, req, res, next) => {
  // Log comprehensive error details with stack trace for debugging
  // Includes request context (URL, method, body, IP, user agent)
  logger.error(`Error occurred: ${err.message}`, {
    error: err.message,
    stack: err.stack,
    name: err.name,
    code: err.code,
    url: req.url,
    method: req.method,
    body: req.body,
    params: req.params,
    query: req.query,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent'),
    timestamp: new Date().toISOString()
  });

  // Handle Multer file upload errors
  // Multer throws specific error codes for different upload issues
  if (err instanceof multer.MulterError) {
    // File size exceeds the configured limit (25MB default)
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File size exceeds 25MB limit'
      });
    }
    // Unexpected field name in multipart form data
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: 'Unexpected field in file upload'
      });
    }
    // Other Multer errors (e.g., too many files, too many fields)
    return res.status(400).json({
      success: false,
      error: `File upload error: ${err.message}`
    });
  }

  // Handle file format validation errors
  // Thrown by multer fileFilter when unsupported format is uploaded
  if (err.message && err.message.includes('Invalid file format')) {
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }

  // Handle Mongoose validation errors
  // Occurs when document doesn't meet schema requirements
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: errors
    });
  }

  // Handle Mongoose cast errors (invalid ObjectId format)
  // Occurs when trying to query with malformed MongoDB ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: 'Invalid ID format'
    });
  }

  // Default error handler for all other errors
  // Uses status code from error object or defaults to 500
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || 'Internal server error'
  });
};

/**
 * 404 Not Found Handler
 * 
 * Catches requests to undefined routes and returns a 404 error.
 * Should be registered before the main error handler.
 * 
 * @function notFoundHandler
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with 404 error
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
};
