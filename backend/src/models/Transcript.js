/**
 * Transcript Model
 * 
 * Mongoose schema and model for storing audio transcription records in MongoDB.
 * Each transcript represents a single audio file that has been processed by Whisper AI.
 * 
 * @module models/Transcript
 * @requires mongoose
 */

import mongoose from 'mongoose';

/**
 * Transcript Schema Definition
 * 
 * @typedef {Object} TranscriptSchema
 * @property {string} filename - Original name of the uploaded audio file (required, trimmed)
 * @property {string} text - Transcribed text content from Whisper AI (required)
 * @property {string} language - Detected language code (e.g., 'en', 'es'), defaults to 'unknown'
 * @property {number} fileSize - Size of the audio file in bytes (required)
 * @property {number|null} duration - Duration of audio in seconds, if available from Whisper
 * @property {Date} createdAt - Timestamp when transcript was created (indexed for sorting)
 * @property {Date} updatedAt - Timestamp when transcript was last updated (auto-managed)
 */
const transcriptSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true,
    trim: true // Remove leading/trailing whitespace
  },
  text: {
    type: String,
    required: true
  },
  language: {
    type: String,
    default: 'unknown' // Set when Whisper detects the language
  },
  fileSize: {
    type: Number,
    required: true // Stored in bytes
  },
  duration: {
    type: Number,
    default: null // Audio duration in seconds (optional)
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true // Indexed for efficient sorting by date
  }
}, {
  timestamps: true // Automatically manage createdAt and updatedAt fields
});

// Performance indexes
// Index on createdAt (descending) for efficient "newest first" queries
transcriptSchema.index({ createdAt: -1 });

// Text index on filename and text fields for full-text search functionality
// Enables searching across both filename and transcript content
transcriptSchema.index({ filename: 'text', text: 'text' });

/**
 * Transcript Model
 * 
 * @class Transcript
 * @description Mongoose model for transcript documents
 */
const Transcript = mongoose.model('Transcript', transcriptSchema);

export default Transcript;
