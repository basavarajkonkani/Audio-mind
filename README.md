# Audio Mind

A full-stack web application for speech-to-text transcription using OpenAI Whisper AI. Upload audio files or record directly in your browser to get accurate AI-powered transcriptions with persistent history and search capabilities.

## Features

- 🎤 **Browser Recording** - Record audio directly in the browser using MediaRecorder API
- 📁 **File Upload** - Upload audio files in .mp3, .wav, or .m4a formats (up to 25MB)
- 🤖 **AI Transcription** - Powered by OpenAI Whisper base model for accurate speech-to-text
- 💾 **Persistent History** - All transcriptions saved to MongoDB with timestamps
- 🔍 **Search & Filter** - Real-time search across filenames and transcript text
- 📥 **Export** - Download transcripts as .txt files or copy to clipboard
- 🎨 **Modern UI** - Dark theme with pink accents, built with TailwindCSS
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices

## Project Structure

```
audio-mind/
├── frontend/              # React + Vite frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── AudioUploader.jsx
│   │   │   ├── RecordAudio.jsx
│   │   │   ├── TranscriptionResult.jsx
│   │   │   ├── TranscriptHistory.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── Header.jsx
│   │   ├── config/        # Configuration files
│   │   ├── utils/         # Utility functions
│   │   ├── App.jsx        # Main application component
│   │   └── main.jsx       # Application entry point
│   ├── .env.example       # Environment variables template
│   └── package.json       # Frontend dependencies
│
├── backend/               # Node.js + Express backend API
│   ├── src/
│   │   ├── config/        # Database and multer configuration
│   │   ├── middleware/    # Express middleware (error handling)
│   │   ├── models/        # Mongoose models (Transcript)
│   │   ├── routes/        # API route handlers
│   │   └── services/      # Business logic (WhisperService, Logger)
│   ├── scripts/
│   │   ├── transcribe.py  # Python Whisper transcription script
│   │   └── requirements.txt # Python dependencies
│   ├── tmp/uploads/       # Temporary file storage
│   ├── logs/              # Application logs
│   ├── server.js          # Express server entry point
│   ├── .env.example       # Environment variables template
│   └── package.json       # Backend dependencies
│
├── .kiro/specs/           # Feature specifications and design docs
└── README.md              # This file
```

## Quick Start

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **Python** 3.9 or higher ([Download](https://www.python.org/))
- **MongoDB** - Local installation or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
- **FFmpeg** - Required for audio processing ([Installation Guide](https://ffmpeg.org/download.html))

### Installation

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd audio-mind
```

#### 2. Setup Backend

```bash
cd backend

# Install Node.js dependencies
npm install

# Install Python dependencies
pip3 install -r scripts/requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env and add your MongoDB URI

# Start the backend server
npm start
```

The backend will start on `http://localhost:3000`

#### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure environment variables (optional)
cp .env.example .env

# Start the development server
npm run dev
```

The frontend will start on `http://localhost:5173`

#### 4. Verify Setup

Run the verification script from the project root:

```bash
chmod +x verify-setup.sh
./verify-setup.sh
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## Environment Variables

### Backend (.env)

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port number | `3000` | No |
| `NODE_ENV` | Environment mode | `development` | No |
| `MONGODB_URI` | MongoDB connection string | - | **Yes** |
| `MAX_FILE_SIZE` | Max upload size in bytes | `26214400` (25MB) | No |
| `UPLOAD_DIR` | Temporary file storage path | `./tmp/uploads` | No |
| `PYTHON_PATH` | Python executable path | `python3` | No |

### Frontend (.env)

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:3000` | No |

## Technology Stack

### Frontend
- **React 18** - UI library with hooks
- **Vite** - Fast build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **Axios** - HTTP client for API requests
- **React Toastify** - Toast notifications
- **MediaRecorder API** - Browser audio recording

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **Multer** - Multipart file upload middleware
- **Winston** - Logging library

### AI Processing
- **Python 3.9+** - Programming language
- **OpenAI Whisper** - Speech recognition model
- **PyTorch** - Machine learning framework
- **FFmpeg** - Audio/video processing

## API Documentation

### Endpoints

#### POST /api/transcribe
Upload an audio file for transcription.

**Request:**
- Content-Type: `multipart/form-data`
- Body: `audio` (file) - Audio file (.mp3, .wav, .m4a, max 25MB)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "filename": "recording.mp3",
    "text": "This is the transcribed text...",
    "language": "en",
    "fileSize": 2457600,
    "createdAt": "2025-11-07T10:30:00.000Z"
  }
}
```

#### GET /api/transcripts
Retrieve all transcription records.

**Query Parameters:**
- `limit` (optional) - Number of records to return (default: 50)
- `skip` (optional) - Number of records to skip for pagination

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "filename": "audio1.mp3",
      "text": "Transcription text...",
      "language": "en",
      "fileSize": 2457600,
      "createdAt": "2025-11-07T10:30:00.000Z"
    }
  ],
  "total": 42
}
```

#### DELETE /api/transcript/:id
Delete a specific transcription record.

**Parameters:**
- `id` - MongoDB ObjectId of the transcript

**Response:**
```json
{
  "success": true,
  "message": "Transcript deleted successfully"
}
```

## Development

### Running in Development Mode

**Backend:**
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

**Frontend:**
```bash
cd frontend
npm run dev  # Vite dev server with HMR
```

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build  # Creates optimized build in dist/
npm run preview  # Preview production build
```

**Backend:**
```bash
cd backend
NODE_ENV=production npm start
```

### Project Scripts

See individual README files in `frontend/` and `backend/` directories for detailed development instructions and available scripts.

## Troubleshooting

### Common Issues

**1. Python/Whisper Installation Issues**
- Ensure Python 3.9+ is installed: `python3 --version`
- Install FFmpeg: Required for audio processing
- See `backend/PYTHON_SETUP.md` for detailed Python setup instructions

**2. MongoDB Connection Errors**
- Verify MongoDB is running (local) or connection string is correct (Atlas)
- Check network access settings in MongoDB Atlas
- Ensure IP address is whitelisted in Atlas

**3. File Upload Errors**
- Check file size is under 25MB
- Verify file format is .mp3, .wav, or .m4a
- Ensure `tmp/uploads` directory exists and is writable

**4. Transcription Timeout**
- Large files may take several minutes to transcribe
- Default timeout is 5 minutes
- Consider using a smaller Whisper model for faster processing

### Logs

Backend logs are stored in:
- Console output (development)
- `backend/logs/` directory (production)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Acknowledgments

- [OpenAI Whisper](https://github.com/openai/whisper) - Speech recognition model
- [React](https://react.dev/) - UI library
- [TailwindCSS](https://tailwindcss.com/) - CSS framework
- [Express.js](https://expressjs.com/) - Backend framework
