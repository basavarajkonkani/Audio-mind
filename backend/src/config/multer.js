/**
 * Multer Configuration
 * 
 * Configures multer middleware for handling multipart/form-data file uploads.
 * Implements file validation, storage configuration, and size limits for audio files.
 * 
 * Supported audio formats: .mp3, .wav, .m4a, .webm
 * Maximum file size: 25MB (configurable via MAX_FILE_SIZE env variable)
 * 
 * @module config/multer
 * @requires multer
 * @requires path
 * @requires fs
 */

import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure upload directory exists before configuring multer
// This directory stores temporary files during upload and transcription
const uploadDir = process.env.UPLOAD_DIR || './tmp/uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Multer Disk Storage Configuration
 * 
 * Defines where and how uploaded files are stored on disk.
 * Files are saved with unique names to prevent collisions.
 * 
 * @type {multer.StorageEngine}
 */
const storage = multer.diskStorage({
  /**
   * Set destination directory for uploaded files
   * 
   * @param {Object} req - Express request object
   * @param {Object} file - Multer file object
   * @param {Function} cb - Callback function (error, destination)
   */
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  
  /**
   * Generate unique filename for uploaded file
   * 
   * Format: fieldname-timestamp-randomnumber.extension
   * Example: audio-1699364400000-123456789.mp3
   * 
   * @param {Object} req - Express request object
   * @param {Object} file - Multer file object with originalname
   * @param {Function} cb - Callback function (error, filename)
   */
  filename: (req, file, cb) => {
    // Create unique suffix using timestamp and random number
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Preserve original file extension
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

/**
 * File Filter Function
 * 
 * Validates uploaded files to ensure only supported audio formats are accepted.
 * Rejects files with unsupported extensions.
 * 
 * @function fileFilter
 * @param {Object} req - Express request object
 * @param {Object} file - Multer file object with originalname and mimetype
 * @param {Function} cb - Callback function (error, acceptFile)
 */
const fileFilter = (req, file, cb) => {
  // List of supported audio file extensions
  const allowedFormats = ['.mp3', '.wav', '.m4a', '.webm'];
  
  // Extract file extension and convert to lowercase for case-insensitive comparison
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedFormats.includes(ext)) {
    // Accept the file
    cb(null, true);
  } else {
    // Reject the file with descriptive error message
    cb(new Error(`Invalid file format. Only ${allowedFormats.join(', ')} files are allowed`), false);
  }
};

/**
 * Multer Upload Configuration
 * 
 * Combines storage, file filter, and size limits into a single multer instance.
 * This instance is used as middleware in route handlers.
 * 
 * @type {multer.Multer}
 * @property {multer.StorageEngine} storage - Disk storage configuration
 * @property {Function} fileFilter - File validation function
 * @property {Object} limits - Upload limits
 * @property {number} limits.fileSize - Maximum file size in bytes (25MB default)
 */
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 26214400 // 25MB (25 * 1024 * 1024 bytes)
  }
});

export default upload;
