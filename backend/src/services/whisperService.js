/**
 * Whisper Service
 * 
 * Service class for integrating with OpenAI Whisper AI via Python subprocess.
 * Handles audio file validation, transcription processing, and temporary file cleanup.
 * 
 * The service spawns a Python subprocess that runs the Whisper model and returns
 * transcription results via stdout in JSON format. Implements timeout handling,
 * comprehensive error logging, and automatic cleanup of temporary files.
 * 
 * @module services/whisperService
 * @requires child_process
 * @requires path
 * @requires fs
 * @requires ./logger
 */

import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import logger from './logger.js';

/**
 * WhisperService Class
 * 
 * Manages the lifecycle of audio transcription using OpenAI Whisper.
 * Provides methods for file validation, transcription, and cleanup.
 * 
 * @class WhisperService
 */
class WhisperService {
  /**
   * Initialize WhisperService with configuration from environment variables
   * 
   * @constructor
   * @property {string} pythonCommand - Path to Python executable (default: 'python3')
   * @property {string} scriptPath - Absolute path to transcribe.py script
   * @property {number} transcriptionTimeout - Maximum transcription time (5 minutes)
   * @property {number} maxFileSize - Maximum allowed file size in bytes (25MB)
   * @property {string[]} allowedFormats - Supported audio file extensions
   */
  constructor() {
    this.pythonCommand = process.env.PYTHON_PATH || 'python3';
    this.scriptPath = path.join(process.cwd(), 'scripts', 'transcribe.py');
    this.transcriptionTimeout = 5 * 60 * 1000; // 5 minutes in milliseconds
    this.maxFileSize = parseInt(process.env.MAX_FILE_SIZE) || 26214400; // 25MB in bytes
    this.allowedFormats = ['.mp3', '.wav', '.m4a', '.webm'];
  }

  /**
   * Validate Audio File Format and Size
   * 
   * Performs comprehensive validation on uploaded audio files to ensure they meet
   * the requirements for transcription. Checks file size, extension, and MIME type.
   * 
   * Validation Rules:
   * - File must exist (not null/undefined)
   * - File size must not exceed maxFileSize (25MB default)
   * - File extension must be in allowedFormats (.mp3, .wav, .m4a, .webm)
   * - MIME type must match expected audio types
   * 
   * @param {Object} file - Multer file object from upload
   * @param {string} file.originalname - Original filename with extension
   * @param {number} file.size - File size in bytes
   * @param {string} file.mimetype - MIME type of the uploaded file
   * @returns {Object} Validation result object
   * @returns {boolean} result.isValid - True if file passes all validations
   * @returns {string|null} result.error - Error message if validation fails, null otherwise
   * 
   * @example
   * const validation = whisperService.validateAudioFile(req.file);
   * if (!validation.isValid) {
   *   return res.status(400).json({ error: validation.error });
   * }
   */
  validateAudioFile(file) {
    if (!file) {
      return {
        isValid: false,
        error: 'No file provided'
      };
    }

    // Check file size
    if (file.size > this.maxFileSize) {
      const maxSizeMB = (this.maxFileSize / (1024 * 1024)).toFixed(0);
      return {
        isValid: false,
        error: `File size exceeds ${maxSizeMB}MB limit`
      };
    }

    // Check file format
    const fileExtension = path.extname(file.originalname).toLowerCase();
    if (!this.allowedFormats.includes(fileExtension)) {
      return {
        isValid: false,
        error: `Invalid file format. Allowed formats: ${this.allowedFormats.join(', ')}`
      };
    }

    // Additional MIME type validation
    const allowedMimeTypes = [
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/x-wav',
      'audio/wave',
      'audio/x-m4a',
      'audio/m4a',
      'audio/webm'
    ];

    if (file.mimetype && !allowedMimeTypes.includes(file.mimetype)) {
      return {
        isValid: false,
        error: 'Invalid audio file type'
      };
    }

    return {
      isValid: true,
      error: null
    };
  }

  /**
   * Delete Temporary File from Filesystem
   * 
   * Safely removes temporary audio files after transcription is complete.
   * Includes error handling to prevent cleanup failures from breaking the application flow.
   * Logs detailed information about the cleanup operation for debugging.
   * 
   * The method checks if the file exists before attempting deletion and logs
   * comprehensive information including file size and cleanup duration.
   * 
   * @async
   * @param {string} filePath - Absolute path to the file to delete
   * @returns {Promise<void>} Resolves when file is deleted or doesn't exist
   * @throws Does not throw - errors are logged but not propagated
   * 
   * @example
   * await whisperService.cleanupTempFile('/tmp/uploads/audio-123.mp3');
   */
  async cleanupTempFile(filePath) {
    const cleanupStartTime = Date.now();
    
    try {
      if (!filePath) {
        logger.warn('No file path provided for cleanup');
        return;
      }

      // Check if file exists before attempting deletion
      if (fs.existsSync(filePath)) {
        const fileStats = fs.statSync(filePath);
        await fs.promises.unlink(filePath);
        const cleanupDuration = Date.now() - cleanupStartTime;
        
        logger.info(`Temporary file deleted: ${filePath}`, {
          filePath,
          fileSize: fileStats.size,
          cleanupDuration: `${cleanupDuration}ms`
        });
      } else {
        logger.debug(`File not found for cleanup: ${filePath}`, {
          filePath
        });
      }
    } catch (error) {
      logger.error(`Failed to delete temporary file ${filePath}: ${error.message}`, {
        filePath,
        error: error.message,
        stack: error.stack,
        errorCode: error.code
      });
      // Don't throw error - cleanup failure shouldn't break the flow
    }
  }

  /**
   * Transcribe Audio File Using Whisper AI
   * 
   * Spawns a Python subprocess to run OpenAI Whisper transcription on the provided audio file.
   * The Python script (transcribe.py) loads the Whisper base model, processes the audio,
   * and returns transcription results as JSON via stdout.
   * 
   * Process Flow:
   * 1. Spawn Python subprocess with file path as command-line argument
   * 2. Capture stdout (JSON result) and stderr (errors/warnings) streams
   * 3. Monitor process with 5-minute timeout
   * 4. Parse JSON response when process completes successfully
   * 5. Return transcription text and detected language
   * 
   * Error Handling:
   * - Process spawn failures (Python not found, script missing)
   * - Non-zero exit codes from Python process
   * - Invalid JSON responses
   * - Timeout after 5 minutes
   * - All errors are logged with comprehensive context
   * 
   * @async
   * @param {string} filePath - Absolute path to the audio file to transcribe
   * @returns {Promise<Object>} Transcription result object
   * @returns {string} result.text - Transcribed text content from Whisper
   * @returns {string} result.language - Detected language code (e.g., 'en', 'es', 'fr')
   * @throws {Error} If Python process fails, times out, or returns invalid JSON
   * 
   * @example
   * try {
   *   const result = await whisperService.transcribe('/tmp/audio-123.mp3');
   *   console.log(result.text); // "This is the transcribed text..."
   *   console.log(result.language); // "en"
   * } catch (error) {
   *   console.error('Transcription failed:', error.message);
   * }
   */
  async transcribe(filePath) {
    logger.info(`Starting Whisper transcription process`, {
      filePath,
      pythonCommand: this.pythonCommand,
      scriptPath: this.scriptPath,
      startTime: new Date().toISOString()
    });
    const startTime = Date.now();

    return new Promise((resolve, reject) => {
      // Spawn Python subprocess
      const python = spawn(this.pythonCommand, [this.scriptPath, filePath]);

      let output = '';
      let errorOutput = '';
      let timeoutId;

      logger.debug(`Python subprocess spawned with PID: ${python.pid}`);

      // Capture stdout
      python.stdout.on('data', (data) => {
        output += data.toString();
        logger.debug(`Python stdout chunk received: ${data.toString().substring(0, 100)}...`);
      });

      // Capture stderr
      python.stderr.on('data', (data) => {
        errorOutput += data.toString();
        logger.debug(`Python stderr: ${data.toString()}`);
      });

      // Handle process completion
      python.on('close', (code) => {
        clearTimeout(timeoutId);
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);

        logger.info(`Python process closed with code ${code}`, {
          exitCode: code,
          duration: `${duration}s`,
          pid: python.pid
        });

        if (code !== 0) {
          logger.error(`Python process exited with non-zero code`, {
            exitCode: code,
            errorOutput,
            filePath,
            duration: `${duration}s`
          });
          reject(new Error(errorOutput || 'Python transcription process failed'));
          return;
        }

        try {
          // Parse JSON response from Python
          const result = JSON.parse(output);

          if (!result.success) {
            logger.error(`Transcription failed with error from Python`, {
              error: result.error,
              filePath,
              duration: `${duration}s`
            });
            reject(new Error(result.error || 'Transcription failed'));
            return;
          }

          logger.info(`Transcription completed successfully`, {
            duration: `${duration}s`,
            language: result.language,
            textLength: result.text.length,
            filePath
          });
          
          resolve({
            text: result.text,
            language: result.language
          });
        } catch (parseError) {
          logger.error(`Failed to parse Python output`, {
            parseError: parseError.message,
            rawOutput: output.substring(0, 500),
            filePath,
            stack: parseError.stack
          });
          reject(new Error('Invalid JSON response from transcription script'));
        }
      });

      // Handle process errors
      python.on('error', (error) => {
        clearTimeout(timeoutId);
        logger.error(`Failed to spawn Python process`, {
          error: error.message,
          stack: error.stack,
          pythonCommand: this.pythonCommand,
          scriptPath: this.scriptPath,
          filePath
        });
        reject(new Error(`Failed to start transcription process: ${error.message}`));
      });

      // Implement 5-minute timeout
      timeoutId = setTimeout(() => {
        python.kill('SIGTERM');
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        logger.error(`Transcription timeout exceeded`, {
          timeout: `${this.transcriptionTimeout / 1000}s`,
          actualDuration: `${duration}s`,
          filePath,
          pid: python.pid
        });
        reject(new Error('Transcription timeout - process took longer than 5 minutes'));
      }, this.transcriptionTimeout);
    });
  }
}

export default WhisperService;
