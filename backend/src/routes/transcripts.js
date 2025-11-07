/**
 * Transcript Routes
 * 
 * API route handlers for audio transcription and transcript management.
 * Provides endpoints for uploading audio files, retrieving transcripts,
 * and deleting transcript records.
 * 
 * @module routes/transcripts
 * @requires express
 * @requires ../config/multer
 * @requires ../services/whisperService
 * @requires ../models/Transcript
 * @requires ../services/logger
 */

import express from 'express';
import upload from '../config/multer.js';
import WhisperService from '../services/whisperService.js';
import Transcript from '../models/Transcript.js';
import logger from '../services/logger.js';

const router = express.Router();
const whisperService = new WhisperService();

/**
 * POST /api/transcribe
 * 
 * Upload an audio file and receive AI-powered transcription using Whisper.
 * 
 * Process Flow:
 * 1. Multer middleware validates and saves uploaded file
 * 2. WhisperService validates file format and size
 * 3. Python subprocess runs Whisper AI transcription
 * 4. Transcript saved to MongoDB
 * 5. Temporary file deleted
 * 6. Transcript data returned to client
 * 
 * @route POST /api/transcribe
 * @param {File} audio - Audio file in multipart/form-data (required)
 * @returns {Object} 200 - Transcription result with metadata
 * @returns {Object} 400 - Validation error (invalid format, size, or missing file)
 * @returns {Object} 500 - Transcription or server error
 * 
 * @example
 * // Request
 * POST /api/transcribe
 * Content-Type: multipart/form-data
 * Body: { audio: <file> }
 * 
 * // Response
 * {
 *   "success": true,
 *   "data": {
 *     "id": "507f1f77bcf86cd799439011",
 *     "filename": "recording.mp3",
 *     "text": "This is the transcribed text...",
 *     "language": "en",
 *     "fileSize": 2457600,
 *     "duration": 30.5,
 *     "createdAt": "2025-11-07T10:30:00.000Z"
 *   }
 * }
 */
router.post('/transcribe', upload.single('audio'), async (req, res, next) => {
  let tempFilePath = null;

  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No audio file provided'
      });
    }

    tempFilePath = req.file.path;
    const fileSize = req.file.size;
    const filename = req.file.originalname;

    logger.info(`Received file: ${filename}, Size: ${(fileSize / (1024 * 1024)).toFixed(2)}MB`, {
      filename,
      fileSize,
      filePath: tempFilePath,
      mimeType: req.file.mimetype
    });

    // Validate audio file
    const validation = whisperService.validateAudioFile(req.file);
    if (!validation.isValid) {
      logger.warn(`File validation failed for ${filename}: ${validation.error}`, {
        filename,
        error: validation.error
      });
      // Clean up uploaded file
      await whisperService.cleanupTempFile(tempFilePath);
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    // Transcribe audio using WhisperService
    const transcriptionStartTime = Date.now();
    logger.info(`Starting transcription for: ${filename}`, {
      filename,
      fileSize,
      startTime: new Date().toISOString()
    });
    
    const transcriptionResult = await whisperService.transcribe(tempFilePath);
    const transcriptionDuration = ((Date.now() - transcriptionStartTime) / 1000).toFixed(2);

    // Log transcription completion with duration and word count
    const wordCount = transcriptionResult.text.split(/\s+/).filter(word => word.length > 0).length;
    logger.info(`Transcription completed for ${filename} in ${transcriptionDuration}s`, {
      filename,
      duration: transcriptionDuration,
      wordCount,
      language: transcriptionResult.language,
      textLength: transcriptionResult.text.length
    });

    // Save transcript to MongoDB
    const transcript = new Transcript({
      filename: filename,
      text: transcriptionResult.text,
      language: transcriptionResult.language,
      fileSize: fileSize,
      duration: parseFloat(transcriptionDuration)
    });

    await transcript.save();
    logger.info(`Transcript saved to database with ID: ${transcript._id}`);

    // Delete temporary file
    await whisperService.cleanupTempFile(tempFilePath);

    // Return transcript data
    res.status(200).json({
      success: true,
      data: {
        id: transcript._id,
        filename: transcript.filename,
        text: transcript.text,
        language: transcript.language,
        fileSize: transcript.fileSize,
        duration: transcript.duration,
        createdAt: transcript.createdAt
      }
    });

  } catch (error) {
    logger.error(`Transcription error: ${error.message}`, { 
      stack: error.stack,
      filename: req.file?.originalname,
      fileSize: req.file?.size,
      filePath: tempFilePath,
      errorName: error.name,
      errorCode: error.code
    });

    // Clean up temporary file on error
    if (tempFilePath) {
      await whisperService.cleanupTempFile(tempFilePath);
    }

    // Pass error to error handler middleware
    next(error);
  }
});

/**
 * GET /api/transcripts
 * 
 * Retrieve all transcript records from the database with pagination support.
 * Results are sorted by creation date (newest first).
 * 
 * @route GET /api/transcripts
 * @param {number} [limit=50] - Maximum number of transcripts to return (query parameter)
 * @param {number} [skip=0] - Number of transcripts to skip for pagination (query parameter)
 * @returns {Object} 200 - Array of transcripts with pagination metadata
 * @returns {Object} 500 - Database or server error
 * 
 * @example
 * // Request
 * GET /api/transcripts?limit=10&skip=0
 * 
 * // Response
 * {
 *   "success": true,
 *   "data": [
 *     {
 *       "id": "507f1f77bcf86cd799439011",
 *       "filename": "audio1.mp3",
 *       "text": "Transcription text...",
 *       "language": "en",
 *       "fileSize": 2457600,
 *       "duration": 30.5,
 *       "createdAt": "2025-11-07T10:30:00.000Z"
 *     }
 *   ],
 *   "total": 42,
 *   "limit": 10,
 *   "skip": 0
 * }
 */
router.get('/transcripts', async (req, res, next) => {
  try {
    // Parse pagination parameters
    const limit = parseInt(req.query.limit) || 50;
    const skip = parseInt(req.query.skip) || 0;

    logger.debug(`Fetching transcripts with limit=${limit}, skip=${skip}`);

    // Fetch transcripts sorted by createdAt descending
    const transcripts = await Transcript.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    // Get total count for pagination
    const total = await Transcript.countDocuments();

    logger.info(`Fetched ${transcripts.length} transcripts (total: ${total})`, {
      count: transcripts.length,
      total,
      limit,
      skip
    });

    res.status(200).json({
      success: true,
      data: transcripts.map(t => ({
        id: t._id,
        filename: t.filename,
        text: t.text,
        language: t.language,
        fileSize: t.fileSize,
        duration: t.duration,
        createdAt: t.createdAt
      })),
      total: total,
      limit: limit,
      skip: skip
    });

  } catch (error) {
    logger.error(`Error fetching transcripts: ${error.message}`, { stack: error.stack });
    next(error);
  }
});

/**
 * DELETE /api/transcript/:id
 * 
 * Delete a specific transcript record from the database by its MongoDB ObjectId.
 * Validates the ID format before attempting deletion.
 * 
 * @route DELETE /api/transcript/:id
 * @param {string} id - MongoDB ObjectId of the transcript to delete (URL parameter)
 * @returns {Object} 200 - Success message confirming deletion
 * @returns {Object} 400 - Invalid ID format
 * @returns {Object} 404 - Transcript not found
 * @returns {Object} 500 - Database or server error
 * 
 * @example
 * // Request
 * DELETE /api/transcript/507f1f77bcf86cd799439011
 * 
 * // Response
 * {
 *   "success": true,
 *   "message": "Transcript deleted successfully"
 * }
 */
router.delete('/transcript/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.debug(`Attempting to delete transcript: ${id}`);

    // Validate ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      logger.warn(`Invalid transcript ID format: ${id}`);
      return res.status(400).json({
        success: false,
        error: 'Invalid transcript ID format'
      });
    }

    // Find and delete transcript
    const transcript = await Transcript.findByIdAndDelete(id);

    if (!transcript) {
      logger.warn(`Transcript not found for deletion: ${id}`);
      return res.status(404).json({
        success: false,
        error: 'Transcript not found'
      });
    }

    logger.info(`Transcript deleted successfully: ${id}`, {
      transcriptId: id,
      filename: transcript.filename,
      deletedAt: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: 'Transcript deleted successfully'
    });

  } catch (error) {
    logger.error(`Error deleting transcript: ${error.message}`, { stack: error.stack });
    next(error);
  }
});

export default router;
