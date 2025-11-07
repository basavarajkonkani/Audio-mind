/**
 * Audio Uploader Component
 * 
 * Handles audio file selection, validation, and upload to the backend API.
 * Supports both click-to-upload and drag-and-drop interactions.
 * 
 * Features:
 * - File format validation (.mp3, .wav, .m4a)
 * - File size validation (max 25MB)
 * - Drag-and-drop support with visual feedback
 * - Upload progress tracking
 * - Error handling with toast notifications
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Function} props.onTranscriptionStart - Callback when upload begins
 * @param {Function} props.onTranscriptionComplete - Callback with transcript data when complete
 * @param {Function} props.onError - Callback when upload or transcription fails
 * @returns {JSX.Element} Audio uploader UI with drag-and-drop zone
 */

import { useState, useRef } from 'react';
import axios from '../config/axios';
import { toast } from 'react-toastify';
import logger from '../utils/logger';

// Maximum file size: 25MB in bytes (matches backend limit)
const MAX_FILE_SIZE = 25 * 1024 * 1024;

// Accepted audio file formats
const ACCEPTED_FORMATS = ['.mp3', '.wav', '.m4a'];
const ACCEPTED_MIME_TYPES = ['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/x-m4a'];

function AudioUploader({ onTranscriptionStart, onTranscriptionComplete, onError }) {
  const [selectedFile, setSelectedFile] = useState(null); // Currently selected file
  const [uploadProgress, setUploadProgress] = useState(0); // Upload progress percentage (0-100)
  const [isDragging, setIsDragging] = useState(false); // Drag-over state for visual feedback
  const [isUploading, setIsUploading] = useState(false); // Upload in progress state
  const fileInputRef = useRef(null); // Reference to hidden file input element

  /**
   * Validate File Format and Size
   * 
   * Checks if the selected file meets requirements for transcription.
   * Validates both file extension and MIME type for security.
   * 
   * @function validateFile
   * @param {File} file - The file to validate
   * @returns {Object} Validation result
   * @returns {boolean} result.valid - True if file passes all validations
   * @returns {string} result.error - Error message if validation fails
   */
  const validateFile = (file) => {
    if (!file) {
      logger.logValidationError('file', null, 'No file selected');
      return { valid: false, error: 'No file selected' };
    }

    // Check file extension
    const fileName = file.name.toLowerCase();
    const hasValidExtension = ACCEPTED_FORMATS.some(format => fileName.endsWith(format));
    
    if (!hasValidExtension) {
      logger.logValidationError('fileExtension', fileName, `Invalid format. Expected: ${ACCEPTED_FORMATS.join(', ')}`);
      return { 
        valid: false, 
        error: `Invalid file format. Please upload ${ACCEPTED_FORMATS.join(', ')} files` 
      };
    }

    // Check MIME type
    const hasValidMimeType = ACCEPTED_MIME_TYPES.includes(file.type);
    if (!hasValidMimeType && file.type !== '') {
      logger.logValidationError('fileMimeType', file.type, `Invalid MIME type. Expected: ${ACCEPTED_MIME_TYPES.join(', ')}`);
      return { 
        valid: false, 
        error: `Invalid file type. Please upload ${ACCEPTED_FORMATS.join(', ')} files` 
      };
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
      logger.logValidationError('fileSize', `${(file.size / (1024 * 1024)).toFixed(2)}MB`, `Exceeds ${sizeMB}MB limit`);
      return { 
        valid: false, 
        error: `File size exceeds ${sizeMB}MB limit` 
      };
    }

    logger.debug('File validation passed', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type
    });

    return { valid: true };
  };

  // Handle file selection from input
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const validation = validateFile(file);
      if (validation.valid) {
        setSelectedFile(file);
      } else {
        toast.error(validation.error);
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };

  // Handle drag events
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      const validation = validateFile(file);
      if (validation.valid) {
        setSelectedFile(file);
      } else {
        toast.error(validation.error);
      }
    }
  };

  // Upload file to backend
  const uploadFile = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    // Validate again before upload
    const validation = validateFile(selectedFile);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    // Call onTranscriptionStart callback
    if (onTranscriptionStart) {
      onTranscriptionStart();
    }

    try {
      logger.info('Starting file upload', {
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type
      });

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('audio', selectedFile);

      // Send POST request to backend
      const response = await axios.post('/api/transcribe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
          logger.debug(`Upload progress: ${percentCompleted}%`);
        },
      });

      // Handle successful response
      if (response.data.success) {
        const transcript = response.data.data;
        
        logger.info('File upload and transcription successful', {
          transcriptId: transcript.id,
          fileName: transcript.filename,
          textLength: transcript.text.length
        });

        // Call onTranscriptionComplete callback
        if (onTranscriptionComplete) {
          onTranscriptionComplete(transcript);
        }

        // Reset state
        setSelectedFile(null);
        setUploadProgress(0);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        throw new Error(response.data.error || 'Transcription failed');
      }
    } catch (error) {
      // Handle different error types
      let errorMessage = 'Upload failed. Please try again.';
      
      if (error.response) {
        // Backend returned an error response
        errorMessage = error.response.data?.error || errorMessage;
        logger.logComponentError('AudioUploader', error, {
          action: 'uploadFile',
          fileName: selectedFile.name,
          statusCode: error.response.status,
          responseData: error.response.data
        });
      } else if (error.request) {
        // Network error
        errorMessage = 'Network error. Please check your connection.';
        logger.error('Network error during file upload', {
          fileName: selectedFile.name,
          error: error.message
        });
      } else {
        logger.logComponentError('AudioUploader', error, {
          action: 'uploadFile',
          fileName: selectedFile.name
        });
      }

      toast.error(errorMessage);
      
      // Call onError callback
      if (onError) {
        onError(error);
      }
    } finally {
      setIsUploading(false);
    }
  };

  // Handle click on drop zone
  const handleDropZoneClick = () => {
    if (fileInputRef.current && !isUploading) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="space-y-4">
      {/* Drag and Drop Zone */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer
          ${isDragging 
            ? 'border-primary bg-primary/10' 
            : 'border-border hover:border-primary/50 bg-surface'
          }
          ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleDropZoneClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_FORMATS.join(',')}
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />

        <div className="space-y-2">
          <svg
            className="mx-auto h-12 w-12 text-text-secondary"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="text-text-primary">
            <span className="font-semibold text-primary">Click to upload</span> or drag and drop
          </div>
          
          <p className="text-sm text-text-secondary">
            {ACCEPTED_FORMATS.join(', ').toUpperCase()} (max {(MAX_FILE_SIZE / (1024 * 1024)).toFixed(0)}MB)
          </p>
        </div>
      </div>

      {/* Selected File Info */}
      {selectedFile && (
        <div className="bg-surface rounded-lg p-4 border border-border fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <svg
                className="h-8 w-8 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                />
              </svg>
              <div>
                <p className="text-text-primary font-medium">{selectedFile.name}</p>
                <p className="text-sm text-text-secondary">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
            
            {!isUploading && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                className="text-text-secondary hover:text-status-error transition-colors"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Upload Progress */}
          {isUploading && uploadProgress > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-text-secondary">Uploading...</span>
                <span className="text-primary font-medium">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-surface-elevated rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload Button */}
      <button
        onClick={uploadFile}
        disabled={!selectedFile || isUploading}
        className={`
          w-full py-3 px-6 rounded-lg font-semibold transition-all
          ${selectedFile && !isUploading
            ? 'bg-primary hover:bg-primary-hover text-white hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5'
            : 'bg-surface-elevated text-text-secondary cursor-not-allowed'
          }
        `}
      >
        {isUploading ? 'Transcribing...' : 'Upload and Transcribe'}
      </button>
    </div>
  );
}

export default AudioUploader;
