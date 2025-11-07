# Requirements Document

## Introduction

This document specifies the requirements for a full-stack Speech-to-Text Web Application that enables users to upload or record audio files and receive AI-powered transcriptions using OpenAI Whisper. The system provides a modern, responsive interface with transcript management capabilities including history viewing, searching, and persistence.

## Glossary

- **Frontend Application**: The React.js-based user interface that runs in the web browser
- **Backend API**: The Node.js Express server that handles HTTP requests and orchestrates transcription
- **Whisper Engine**: The OpenAI Whisper AI model executed via Python subprocess for audio transcription
- **Transcript Database**: The MongoDB Atlas database storing transcription records
- **Audio File**: User-provided audio in formats .mp3, .wav, or .m4a
- **Transcription Record**: A database entry containing filename, transcript text, language, and timestamp

## Requirements

### Requirement 1

**User Story:** As a user, I want to upload audio files from my device, so that I can get them transcribed without recording new audio

#### Acceptance Criteria

1. THE Frontend Application SHALL accept audio file uploads in .mp3, .wav, and .m4a formats
2. WHEN a user selects an audio file, THE Frontend Application SHALL validate the file format before upload
3. WHEN a valid audio file is uploaded, THE Frontend Application SHALL send the file to the Backend API via POST request to /api/transcribe endpoint
4. IF an invalid file format is selected, THEN THE Frontend Application SHALL display an error message to the user
5. WHILE the file is uploading, THE Frontend Application SHALL display a progress indicator

### Requirement 2

**User Story:** As a user, I want to record audio directly in the browser, so that I can transcribe speech without having a pre-recorded file

#### Acceptance Criteria

1. THE Frontend Application SHALL provide a record button that initiates browser-based audio recording
2. WHEN the record button is clicked, THE Frontend Application SHALL request microphone permissions from the browser
3. WHILE recording is active, THE Frontend Application SHALL display a visual indicator showing recording status
4. WHEN the user stops recording, THE Frontend Application SHALL convert the recorded audio to a supported format
5. WHEN recording is complete, THE Frontend Application SHALL send the recorded audio to the Backend API for transcription

### Requirement 3

**User Story:** As a user, I want to see the transcription result displayed clearly, so that I can read and use the transcribed text

#### Acceptance Criteria

1. WHEN transcription is in progress, THE Frontend Application SHALL display a "Transcribing..." animation with progress indicator
2. WHEN transcription completes successfully, THE Frontend Application SHALL display the transcript text in a styled result box
3. THE Frontend Application SHALL provide a download option for the transcription text
4. THE Frontend Application SHALL display success toast messages when transcription completes
5. IF transcription fails, THEN THE Frontend Application SHALL display an error toast message with failure details

### Requirement 4

**User Story:** As a user, I want the application to have a modern, professional interface, so that I trust the service and enjoy using it

#### Acceptance Criteria

1. THE Frontend Application SHALL implement a responsive design that works on desktop and mobile devices
2. THE Frontend Application SHALL use a dark theme with black background and pink accent colors
3. THE Frontend Application SHALL include a header component displaying logo and title "Whisper Transcriber"
4. THE Frontend Application SHALL use TailwindCSS for styling with consistent spacing and typography
5. THE Frontend Application SHALL provide smooth transitions and animations for user interactions

### Requirement 5

**User Story:** As a system administrator, I want the backend to handle file uploads securely, so that the system processes audio files safely

#### Acceptance Criteria

1. THE Backend API SHALL use multer middleware to handle multipart file uploads
2. THE Backend API SHALL validate uploaded file size with a maximum limit of 25 megabytes
3. THE Backend API SHALL validate uploaded file types to accept only .mp3, .wav, and .m4a formats
4. WHEN an invalid file is uploaded, THE Backend API SHALL return an HTTP 400 error with descriptive message
5. THE Backend API SHALL store uploaded files temporarily and delete them after transcription completes

### Requirement 6

**User Story:** As a system, I want to transcribe audio using Whisper AI, so that users receive accurate speech-to-text conversion

#### Acceptance Criteria

1. WHEN the Backend API receives an audio file, THE Backend API SHALL invoke the Whisper Engine via Python subprocess
2. THE Whisper Engine SHALL load the base model for transcription processing
3. THE Whisper Engine SHALL process the audio file and return transcribed text in JSON format
4. WHEN transcription completes, THE Backend API SHALL return the transcript text to the Frontend Application
5. IF the Whisper Engine fails, THEN THE Backend API SHALL log the error and return an HTTP 500 error response

### Requirement 7

**User Story:** As a user, I want my transcriptions saved automatically, so that I can access them later without re-transcribing

#### Acceptance Criteria

1. WHEN transcription completes successfully, THE Backend API SHALL save the transcription record to the Transcript Database
2. THE Transcript Database SHALL store filename, transcript text, language, and creation timestamp for each record
3. THE Backend API SHALL generate a unique identifier for each transcription record
4. THE Backend API SHALL provide a GET /api/transcripts endpoint that returns all saved transcriptions
5. THE Backend API SHALL return transcription records sorted by creation date in descending order

### Requirement 8

**User Story:** As a user, I want to view my transcription history, so that I can reference previous transcriptions

#### Acceptance Criteria

1. THE Frontend Application SHALL display a list of previous transcriptions with filename and creation date
2. WHEN the Frontend Application loads, THE Frontend Application SHALL fetch transcription history from GET /api/transcripts endpoint
3. THE Frontend Application SHALL display the most recent transcriptions at the top of the list
4. WHEN a user clicks on a transcription in the history, THE Frontend Application SHALL display the full transcript text
5. THE Frontend Application SHALL update the history list automatically when a new transcription is created

### Requirement 9

**User Story:** As a user, I want to delete transcriptions I no longer need, so that I can manage my transcription history

#### Acceptance Criteria

1. THE Frontend Application SHALL provide a delete button for each transcription in the history list
2. WHEN the delete button is clicked, THE Frontend Application SHALL send a DELETE request to /api/transcript/:id endpoint
3. WHEN the Backend API receives a delete request, THE Backend API SHALL remove the specified transcription from the Transcript Database
4. WHEN deletion completes successfully, THE Frontend Application SHALL remove the transcription from the displayed history
5. IF deletion fails, THEN THE Frontend Application SHALL display an error message to the user

### Requirement 10

**User Story:** As a user, I want to search and filter my transcriptions, so that I can quickly find specific transcripts

#### Acceptance Criteria

1. THE Frontend Application SHALL provide a search input field for filtering transcriptions
2. WHEN a user types in the search field, THE Frontend Application SHALL filter the displayed transcriptions in real-time
3. THE Frontend Application SHALL search across both filename and transcript text content
4. THE Frontend Application SHALL display matching transcriptions with search terms highlighted
5. WHEN the search field is cleared, THE Frontend Application SHALL display all transcriptions again

### Requirement 11

**User Story:** As a developer, I want comprehensive error handling and logging, so that I can diagnose and fix issues quickly

#### Acceptance Criteria

1. THE Backend API SHALL log all incoming requests with timestamp and endpoint information
2. WHEN an error occurs, THE Backend API SHALL log the error details including stack trace
3. THE Backend API SHALL return appropriate HTTP status codes for different error scenarios
4. THE Backend API SHALL include descriptive error messages in API responses
5. THE Frontend Application SHALL log errors to the browser console for debugging purposes
