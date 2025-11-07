# Audio Mind Backend

Backend API server for Audio Mind transcription service. Built with Node.js, Express, and OpenAI Whisper for AI-powered speech-to-text transcription.

## Features

- RESTful API for audio transcription
- File upload handling with validation (max 25MB)
- Integration with OpenAI Whisper via Python subprocess
- MongoDB persistence for transcript history
- Comprehensive error handling and logging
- Automatic temporary file cleanup

## Prerequisites

- **Node.js** 18.x or higher
- **Python** 3.9 or higher
- **MongoDB** (local or Atlas)
- **FFmpeg** (required for audio processing)

## Installation

### 1. Install Node.js Dependencies

```bash
npm install
```

### 2. Install Python Dependencies

Make sure you have Python 3.9+ installed, then:

```bash
pip3 install -r scripts/requirements.txt
```

Or using a virtual environment (recommended):

```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r scripts/requirements.txt
```

**Note:** First-time Whisper installation will download the model (~140MB for base model).

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Required environment variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration (REQUIRED)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/audiomind?retryWrites=true&w=majority

# File Upload Configuration
MAX_FILE_SIZE=26214400  # 25MB in bytes
UPLOAD_DIR=./tmp/uploads

# Python Configuration
PYTHON_PATH=python3
```

### 4. Create Required Directories

```bash
mkdir -p tmp/uploads logs
```

### 5. Start the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:3000`

## API Documentation

### Base URL
```
http://localhost:3000
```

### Endpoints

#### GET /health
Health check endpoint to verify server status.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-07T10:30:00.000Z"
}
```

---

#### POST /api/transcribe
Upload an audio file for transcription.

**Request:**
- **Content-Type:** `multipart/form-data`
- **Body:**
  - `audio` (file) - Audio file to transcribe

**Supported Formats:**
- `.mp3` - MPEG audio
- `.wav` - Waveform audio
- `.m4a` - MPEG-4 audio
- `.webm` - WebM audio (from browser recording)

**File Size Limit:** 25MB

**Example (curl):**
```bash
curl -X POST http://localhost:3000/api/transcribe \
  -F "audio=@/path/to/audio.mp3"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "filename": "recording.mp3",
    "text": "This is the transcribed text from the audio file.",
    "language": "en",
    "fileSize": 2457600,
    "duration": null,
    "createdAt": "2025-11-07T10:30:00.000Z"
  }
}
```

**Error Responses:**

400 - Invalid file format:
```json
{
  "success": false,
  "error": "Invalid file format. Supported formats: .mp3, .wav, .m4a, .webm"
}
```

400 - File too large:
```json
{
  "success": false,
  "error": "File size exceeds 25MB limit"
}
```

500 - Transcription failed:
```json
{
  "success": false,
  "error": "Transcription failed: [error details]"
}
```

---

#### GET /api/transcripts
Retrieve all transcription records, sorted by creation date (newest first).

**Query Parameters:**
- `limit` (optional) - Number of records to return (default: 50)
- `skip` (optional) - Number of records to skip for pagination (default: 0)

**Example:**
```bash
curl http://localhost:3000/api/transcripts?limit=10&skip=0
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "filename": "audio1.mp3",
      "text": "First transcription text...",
      "language": "en",
      "fileSize": 2457600,
      "createdAt": "2025-11-07T10:30:00.000Z"
    },
    {
      "id": "507f1f77bcf86cd799439012",
      "filename": "audio2.wav",
      "text": "Second transcription text...",
      "language": "en",
      "fileSize": 1234567,
      "createdAt": "2025-11-07T09:15:00.000Z"
    }
  ],
  "total": 42
}
```

---

#### DELETE /api/transcript/:id
Delete a specific transcription record.

**Parameters:**
- `id` - MongoDB ObjectId of the transcript to delete

**Example:**
```bash
curl -X DELETE http://localhost:3000/api/transcript/507f1f77bcf86cd799439011
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Transcript deleted successfully"
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "Transcript not found"
}
```

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js       # MongoDB connection configuration
│   │   └── multer.js         # File upload middleware configuration
│   ├── middleware/
│   │   └── errorHandler.js   # Centralized error handling middleware
│   ├── models/
│   │   └── Transcript.js     # Mongoose schema for transcripts
│   ├── routes/
│   │   └── transcripts.js    # API route handlers
│   └── services/
│       ├── logger.js         # Winston logging service
│       └── whisperService.js # Whisper AI integration service
├── scripts/
│   ├── transcribe.py         # Python script for Whisper transcription
│   └── requirements.txt      # Python dependencies
├── tmp/
│   └── uploads/              # Temporary file storage (auto-cleanup)
├── logs/                     # Application logs (Winston)
├── server.js                 # Express server entry point
├── .env                      # Environment variables (create from .env.example)
├── .env.example              # Environment variables template
├── package.json              # Node.js dependencies and scripts
└── README.md                 # This file
```

## Architecture

### Request Flow

1. **Client** uploads audio file via POST /api/transcribe
2. **Multer** validates file format and size, saves to `tmp/uploads/`
3. **WhisperService** spawns Python subprocess with file path
4. **Python script** loads Whisper model and transcribes audio
5. **Python** returns JSON output via stdout
6. **WhisperService** parses response and returns to route handler
7. **Route handler** saves transcript to MongoDB
8. **Cleanup** deletes temporary file
9. **Response** sent back to client with transcript data

### Services

#### WhisperService
Manages the Python subprocess for Whisper transcription.

**Key Methods:**
- `transcribe(filePath)` - Transcribe audio file and return text
- `validateAudioFile(file)` - Validate file format and size
- `cleanupTempFile(filePath)` - Delete temporary files

**Features:**
- 5-minute timeout for long transcriptions
- Automatic error handling and logging
- Support for multiple audio formats

#### Logger Service
Winston-based logging with multiple transports.

**Log Levels:**
- `error` - Critical failures (500 errors, crashes)
- `warn` - Recoverable issues (validation failures)
- `info` - Request logging, transcription events
- `debug` - Detailed execution flow

**Log Files:**
- Console output (development)
- `logs/app-YYYY-MM-DD.log` (production)

## Development

### Available Scripts

```bash
# Start server in production mode
npm start

# Start server with nodemon (auto-reload)
npm run dev

# Run tests (if configured)
npm test
```

### Adding New Endpoints

1. Create route handler in `src/routes/`
2. Add business logic to `src/services/` if needed
3. Register route in `server.js`
4. Update this README with API documentation

### Database Models

The `Transcript` model schema:

```javascript
{
  filename: String,      // Original filename
  text: String,          // Transcribed text
  language: String,      // Detected language (e.g., "en")
  fileSize: Number,      // File size in bytes
  duration: Number,      // Audio duration in seconds (optional)
  createdAt: Date,       // Timestamp (auto-generated)
  updatedAt: Date        // Timestamp (auto-generated)
}
```

## Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port number | `3000` | No |
| `NODE_ENV` | Environment mode (`development` or `production`) | `development` | No |
| `MONGODB_URI` | MongoDB connection string | - | **Yes** |
| `MAX_FILE_SIZE` | Maximum upload size in bytes | `26214400` (25MB) | No |
| `UPLOAD_DIR` | Temporary file storage directory | `./tmp/uploads` | No |
| `PYTHON_PATH` | Path to Python executable | `python3` | No |

## Troubleshooting

### Common Issues

**1. MongoDB Connection Failed**
- Verify MongoDB is running: `mongod --version`
- Check connection string in `.env`
- For Atlas: Ensure IP is whitelisted and credentials are correct

**2. Python/Whisper Not Found**
- Verify Python installation: `python3 --version`
- Check Python dependencies: `pip3 list | grep whisper`
- See `PYTHON_SETUP.md` for detailed setup instructions

**3. FFmpeg Not Found**
- Install FFmpeg: `brew install ffmpeg` (macOS) or `apt-get install ffmpeg` (Linux)
- Verify installation: `ffmpeg -version`

**4. File Upload Errors**
- Check `tmp/uploads/` directory exists and is writable
- Verify file size is under 25MB
- Ensure file format is supported (.mp3, .wav, .m4a, .webm)

**5. Transcription Timeout**
- Large files may take several minutes
- Default timeout is 5 minutes
- Consider using Whisper "tiny" model for faster processing

### Logs

Check logs for detailed error information:

```bash
# View recent logs
tail -f logs/app-$(date +%Y-%m-%d).log

# View all error logs
grep "ERROR" logs/*.log
```

## Performance Optimization

### Whisper Model Selection

The default "base" model balances speed and accuracy. You can change the model in `scripts/transcribe.py`:

```python
# Faster but less accurate
model = whisper.load_model("tiny")

# Slower but more accurate
model = whisper.load_model("medium")
```

**Model Comparison:**
- `tiny` - Fastest, ~1GB RAM, good for testing
- `base` - Balanced, ~1GB RAM, recommended
- `small` - Better accuracy, ~2GB RAM
- `medium` - High accuracy, ~5GB RAM
- `large` - Best accuracy, ~10GB RAM

### Caching

Consider implementing model caching to avoid reloading Whisper on each request (future enhancement).

## Security Considerations

- File uploads are validated for type and size
- Temporary files are automatically deleted after processing
- MongoDB credentials should never be committed to version control
- Use environment variables for all sensitive configuration
- Consider implementing rate limiting for production deployments

## Testing

### Manual Testing

Test the API with curl:

```bash
# Health check
curl http://localhost:3000/health

# Upload audio file
curl -X POST http://localhost:3000/api/transcribe \
  -F "audio=@test-audio.mp3"

# Get all transcripts
curl http://localhost:3000/api/transcripts

# Delete transcript
curl -X DELETE http://localhost:3000/api/transcript/[transcript-id]
```

### Automated Testing

(To be implemented)

## License

MIT
