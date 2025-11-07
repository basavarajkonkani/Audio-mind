# Audio Mind - Project Structure

## Complete Directory Structure

```
AudioMind/
├── frontend/                       # React frontend application
│   ├── dist/                       # Build output (generated)
│   ├── node_modules/               # Frontend dependencies (generated)
│   ├── public/                     # Static assets
│   │   └── vite.svg
│   ├── src/                        # Source code
│   │   ├── assets/                 # Images, icons
│   │   │   └── react.svg
│   │   ├── components/             # React components (to be created)
│   │   ├── App.css                 # App-specific styles
│   │   ├── App.jsx                 # Root component
│   │   ├── index.css               # Global styles with Tailwind
│   │   └── main.jsx                # Entry point
│   ├── .env                        # Environment variables
│   ├── .env.example                # Environment template
│   ├── .gitignore                  # Git ignore rules
│   ├── eslint.config.js            # ESLint configuration
│   ├── index.html                  # HTML template
│   ├── package.json                # Frontend dependencies
│   ├── postcss.config.js           # PostCSS configuration
│   ├── README.md                   # Frontend documentation
│   ├── tailwind.config.js          # Tailwind CSS configuration
│   └── vite.config.js              # Vite configuration
│
├── backend/                        # Node.js backend API
│   ├── logs/                       # Application logs (generated)
│   ├── node_modules/               # Backend dependencies (generated)
│   ├── scripts/                    # Python scripts
│   │   ├── requirements.txt        # Python dependencies
│   │   └── transcribe.py           # Whisper transcription script
│   ├── src/                        # Source code
│   │   ├── config/                 # Configuration files (to be created)
│   │   ├── middleware/             # Express middleware (to be created)
│   │   ├── models/                 # Mongoose models (to be created)
│   │   ├── routes/                 # API routes (to be created)
│   │   └── services/               # Business logic (to be created)
│   ├── tmp/                        # Temporary file storage
│   │   └── uploads/                # Uploaded audio files (temporary)
│   ├── .env                        # Environment variables
│   ├── .env.example                # Environment template
│   ├── .gitignore                  # Git ignore rules
│   ├── package.json                # Backend dependencies
│   ├── PYTHON_SETUP.md             # Python setup guide
│   ├── README.md                   # Backend documentation
│   └── server.js                   # Main server file
│
├── .kiro/                          # Kiro spec files
│   └── specs/
│       └── audio-mind/
│           ├── design.md           # Design document
│           ├── requirements.md     # Requirements document
│           └── tasks.md            # Implementation tasks
│
├── PROJECT_STRUCTURE.md            # This file
└── README.md                       # Root documentation
```

## Technology Stack Summary

### Frontend
- **Framework**: React 18.x
- **Build Tool**: Vite 7.x
- **Styling**: TailwindCSS 3.x with custom dark theme
- **HTTP Client**: Axios
- **Notifications**: React Toastify
- **Browser APIs**: MediaRecorder for audio recording

### Backend
- **Runtime**: Node.js 18.x
- **Framework**: Express.js 4.x
- **Database**: MongoDB with Mongoose ODM
- **File Upload**: Multer
- **Logging**: Winston
- **Environment**: dotenv

### AI Processing
- **Language**: Python 3.9+
- **AI Model**: OpenAI Whisper (base model)
- **Deep Learning**: PyTorch
- **Audio Processing**: FFmpeg

## Key Configuration Files

### Frontend Configuration
- `vite.config.js` - Vite build configuration
- `tailwind.config.js` - Tailwind CSS theme and colors
- `postcss.config.js` - PostCSS plugins
- `.env` - API URL and environment variables

### Backend Configuration
- `server.js` - Express server setup
- `.env` - MongoDB URI, port, file limits
- `scripts/requirements.txt` - Python dependencies

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000
```

### Backend (.env)
```
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/audiomind
MAX_FILE_SIZE=26214400
UPLOAD_DIR=./tmp/uploads
PYTHON_PATH=python3
```

## Next Steps

The project structure is now initialized. The following tasks remain:

1. ✅ Task 1: Initialize project structure and dependencies (COMPLETE)
2. ⏳ Task 2: Set up backend core infrastructure
3. ⏳ Task 3: Implement Python Whisper transcription script
4. ⏳ Task 4: Create WhisperService for backend
5. ⏳ Task 5: Implement backend API endpoints
6. ⏳ Task 6: Set up frontend React application structure
7. ⏳ Task 7: Build core frontend components
8. ⏳ Task 8: Implement audio upload functionality
9. ⏳ Task 9: Implement audio recording functionality
10. ⏳ Task 10: Create transcription result display
11. ⏳ Task 11: Implement transcript history management
12. ⏳ Task 12: Wire up components in App
13. ⏳ Task 13: Add animations and polish
14. ⏳ Task 14: Create environment configuration
15. ⏳ Task 15: Add error logging and monitoring
16. ⏳ Task 16: Create project documentation

## Running the Application

### Start Backend
```bash
cd backend
npm start
```

### Start Frontend
```bash
cd frontend
npm run dev
```

### Access
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Health Check: http://localhost:3000/health
