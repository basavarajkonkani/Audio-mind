# Design Document - Audio Mind

## Overview

Audio Mind is a full-stack web application that provides speech-to-text transcription services using OpenAI's Whisper AI model. The system consists of three main layers: a React-based frontend for user interaction, a Node.js/Express backend for request orchestration, and a Python-based Whisper integration for AI transcription. All transcription records are persisted in MongoDB Atlas for historical access and management.

### Key Design Principles

- **Separation of Concerns**: Clear boundaries between frontend, backend, and AI processing
- **Responsive Design**: Mobile-first approach with TailwindCSS
- **Progressive Enhancement**: Core functionality works first, enhancements layer on top
- **Error Resilience**: Graceful degradation with comprehensive error handling
- **User Experience**: Immediate feedback, smooth animations, and intuitive interactions

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Browser"
        UI[React Frontend]
        MediaAPI[Browser MediaRecorder API]
    end
    
    subgraph "Backend Server"
        Express[Express.js API]
        Multer[Multer Middleware]
        WhisperService[Whisper Service]
        FileSystem[Temporary File Storage]
    end
    
    subgraph "External Services"
        Python[Python Subprocess]
        Whisper[Whisper AI Model]
        MongoDB[(MongoDB Atlas)]
    end
    
    UI -->|HTTP POST /api/transcribe| Express
    UI -->|HTTP GET /api/transcripts| Express
    UI -->|HTTP DELETE /api/transcript/:id| Express
    MediaAPI -->|Audio Blob| UI
    
    Express --> Multer
    Multer --> FileSystem
    Express --> WhisperService
    WhisperService -->|spawn| Python
    Python --> Whisper
    Whisper -->|JSON response| Python
    Python -->|stdout| WhisperService
    WhisperService --> Express
    Express --> MongoDB
    Express -->|JSON response| UI
    
    FileSystem -.->|cleanup| WhisperService
```

### Technology Stack

**Frontend:**
- React 18.x with functional components and hooks
- TailwindCSS 3.x for styling
- Axios for HTTP requests
- React-Toastify for notifications
- Browser MediaRecorder API for audio recording

**Backend:**
- Node.js 18.x LTS
- Express.js 4.x for REST API
- Multer for multipart file uploads
- Mongoose 7.x for MongoDB ODM
- Child Process for Python subprocess execution
- Winston for logging

**AI Processing:**
- Python 3.9+
- OpenAI Whisper (base model)
- JSON for inter-process communication

**Database:**
- MongoDB Atlas (cloud-hosted)
- Mongoose schemas for data modeling

## Components and Interfaces

### Frontend Components

#### 1. App Component (App.jsx)
**Responsibility**: Root component managing global state and layout

**State:**
```javascript
{
  transcripts: [],           // Array of transcript objects
  currentTranscript: null,   // Currently displayed transcript
  isTranscribing: false,     // Loading state
  searchQuery: ''            // Search filter text
}
```

**Key Methods:**
- `fetchTranscripts()`: Load all transcripts from API
- `handleNewTranscript(transcript)`: Add new transcript to state
- `handleDeleteTranscript(id)`: Remove transcript from state and API

#### 2. Header Component (Header.jsx)
**Responsibility**: Display branding and navigation

**Props:**
```javascript
{
  title: string  // Application title
}
```

**Styling**: Dark background (#000000), pink accent (#EC4899), logo positioning

#### 3. AudioUploader Component (AudioUploader.jsx)
**Responsibility**: Handle file selection and upload

**Props:**
```javascript
{
  onTranscriptionStart: () => void,
  onTranscriptionComplete: (transcript) => void,
  onError: (error) => void
}
```

**State:**
```javascript
{
  selectedFile: File | null,
  uploadProgress: number,
  isDragging: boolean
}
```

**Key Methods:**
- `handleFileSelect(event)`: Validate and set selected file
- `handleDragDrop(event)`: Support drag-and-drop upload
- `uploadFile()`: Send file to backend via FormData
- `validateFile(file)`: Check format and size constraints

**Accepted Formats**: .mp3, .wav, .m4a (max 25MB)

#### 4. RecordAudio Component (RecordAudio.jsx)
**Responsibility**: Browser-based audio recording

**State:**
```javascript
{
  isRecording: boolean,
  recordingTime: number,
  mediaRecorder: MediaRecorder | null,
  audioChunks: Blob[]
}
```

**Key Methods:**
- `startRecording()`: Request mic permission and start MediaRecorder
- `stopRecording()`: Stop recording and create audio blob
- `sendRecording(blob)`: Convert to File and upload to backend

**Browser API**: MediaRecorder with audio/webm codec

#### 5. TranscriptionResult Component (TranscriptionResult.jsx)
**Responsibility**: Display transcription text with actions

**Props:**
```javascript
{
  transcript: {
    id: string,
    filename: string,
    text: string,
    language: string,
    createdAt: Date
  },
  onDownload: () => void
}
```

**Features:**
- Styled text box with copy-to-clipboard
- Download as .txt file
- Character/word count display
- Timestamp formatting

#### 6. LoadingSpinner Component (LoadingSpinner.jsx)
**Responsibility**: Visual feedback during transcription

**Props:**
```javascript
{
  message: string,  // "Transcribing..." or custom message
  progress: number  // Optional progress percentage
}
```

**Animation**: Pulsing pink spinner with animated text

#### 7. TranscriptHistory Component (TranscriptHistory.jsx)
**Responsibility**: List and manage past transcriptions

**Props:**
```javascript
{
  transcripts: [],
  onSelect: (transcript) => void,
  onDelete: (id) => void,
  searchQuery: string
}
```

**Features:**
- Virtualized list for performance
- Click to view full transcript
- Delete button with confirmation
- Date grouping (Today, Yesterday, Older)

#### 8. SearchBar Component (SearchBar.jsx)
**Responsibility**: Filter transcripts in real-time

**Props:**
```javascript
{
  value: string,
  onChange: (query) => void,
  placeholder: string
}
```

**Behavior**: Debounced input (300ms) to avoid excessive filtering

#### 9. Toast Notifications
**Library**: react-toastify

**Types:**
- Success: Green with checkmark (transcription complete)
- Error: Red with X icon (upload/transcription failed)
- Info: Blue with info icon (recording started)

**Position**: Top-right corner, auto-dismiss after 5 seconds

### Backend API Endpoints

#### POST /api/transcribe
**Purpose**: Accept audio file and return transcription

**Request:**
```javascript
Content-Type: multipart/form-data
Body: {
  audio: File  // Audio file from frontend
}
```

**Response (Success):**
```javascript
Status: 200
Body: {
  success: true,
  data: {
    id: "507f1f77bcf86cd799439011",
    filename: "recording.mp3",
    text: "This is the transcribed text...",
    language: "en",
    createdAt: "2025-11-07T10:30:00.000Z"
  }
}
```

**Response (Error):**
```javascript
Status: 400/500
Body: {
  success: false,
  error: "Invalid file format" | "Transcription failed"
}
```

**Processing Flow:**
1. Multer validates and saves file to `/tmp/uploads/`
2. WhisperService spawns Python subprocess with file path
3. Python script loads Whisper model and transcribes
4. Backend receives JSON output from Python stdout
5. Transcript saved to MongoDB
6. Temporary file deleted
7. Response sent to frontend

#### GET /api/transcripts
**Purpose**: Retrieve all transcription records

**Request:**
```javascript
Method: GET
Query Params: {
  limit?: number,    // Default: 50
  skip?: number,     // For pagination
  sort?: string      // Default: "-createdAt"
}
```

**Response:**
```javascript
Status: 200
Body: {
  success: true,
  data: [
    {
      id: "507f1f77bcf86cd799439011",
      filename: "audio1.mp3",
      text: "Transcription text...",
      language: "en",
      createdAt: "2025-11-07T10:30:00.000Z"
    },
    // ... more transcripts
  ],
  total: 42
}
```

#### DELETE /api/transcript/:id
**Purpose**: Remove a specific transcription record

**Request:**
```javascript
Method: DELETE
Params: {
  id: string  // MongoDB ObjectId
}
```

**Response (Success):**
```javascript
Status: 200
Body: {
  success: true,
  message: "Transcript deleted successfully"
}
```

**Response (Not Found):**
```javascript
Status: 404
Body: {
  success: false,
  error: "Transcript not found"
}
```

### Backend Services

#### WhisperService (services/whisperService.js)
**Responsibility**: Orchestrate Python subprocess for transcription

**Key Methods:**

```javascript
class WhisperService {
  async transcribe(filePath) {
    // Spawn Python process
    // Pass file path as argument
    // Capture stdout/stderr
    // Parse JSON response
    // Handle errors
    // Return transcript object
  }
  
  validateAudioFile(file) {
    // Check file extension
    // Verify file size < 25MB
    // Return validation result
  }
  
  cleanupTempFile(filePath) {
    // Delete temporary audio file
    // Log cleanup action
  }
}
```

**Error Handling:**
- Python process spawn failure
- Whisper model loading errors
- Invalid audio format errors
- Timeout after 5 minutes

#### Logger Service (services/logger.js)
**Responsibility**: Centralized logging with Winston

**Log Levels:**
- `error`: Critical failures (500 errors, crashes)
- `warn`: Recoverable issues (validation failures)
- `info`: Request logging, transcription completion
- `debug`: Detailed execution flow

**Log Format:**
```
[2025-11-07 10:30:15] [INFO] POST /api/transcribe - File: audio.mp3, Size: 2.3MB
[2025-11-07 10:30:45] [INFO] Transcription completed - Duration: 30s, Words: 245
```

**Transports:**
- Console (development)
- File rotation (production): `logs/app-%DATE%.log`

### Python Whisper Integration

#### transcribe.py
**Location**: `backend/scripts/transcribe.py`

**Implementation:**
```python
import sys
import json
import whisper
import warnings

# Suppress warnings
warnings.filterwarnings("ignore")

def transcribe_audio(file_path):
    try:
        # Load Whisper base model
        model = whisper.load_model("base")
        
        # Transcribe audio file
        result = model.transcribe(file_path)
        
        # Return JSON response
        output = {
            "success": True,
            "text": result["text"],
            "language": result.get("language", "unknown")
        }
        print(json.dumps(output))
        
    except Exception as e:
        error_output = {
            "success": False,
            "error": str(e)
        }
        print(json.dumps(error_output))
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "error": "No file path provided"}))
        sys.exit(1)
    
    file_path = sys.argv[1]
    transcribe_audio(file_path)
```

**Model Selection**: Base model balances speed and accuracy
**Alternative Models**: tiny (faster), small, medium, large (more accurate)

**Node.js Integration:**
```javascript
const { spawn } = require('child_process');

function runWhisper(filePath) {
  return new Promise((resolve, reject) => {
    const python = spawn('python3', ['scripts/transcribe.py', filePath]);
    
    let output = '';
    let errorOutput = '';
    
    python.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    python.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });
    
    python.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(errorOutput || 'Python process failed'));
      } else {
        try {
          const result = JSON.parse(output);
          resolve(result);
        } catch (e) {
          reject(new Error('Invalid JSON from Python'));
        }
      }
    });
    
    // Timeout after 5 minutes
    setTimeout(() => {
      python.kill();
      reject(new Error('Transcription timeout'));
    }, 300000);
  });
}
```

## Data Models

### Transcript Schema (MongoDB)

```javascript
const transcriptSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true,
    trim: true
  },
  text: {
    type: String,
    required: true
  },
  language: {
    type: String,
    default: 'unknown'
  },
  fileSize: {
    type: Number,  // In bytes
    required: true
  },
  duration: {
    type: Number,  // In seconds (if available from Whisper)
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true  // Index for sorting
  }
}, {
  timestamps: true  // Adds createdAt and updatedAt
});

// Indexes for performance
transcriptSchema.index({ createdAt: -1 });
transcriptSchema.index({ filename: 'text', text: 'text' });  // Text search

const Transcript = mongoose.model('Transcript', transcriptSchema);
```

### Frontend State Shape

```javascript
// Global App State
{
  transcripts: [
    {
      id: string,
      filename: string,
      text: string,
      language: string,
      fileSize: number,
      duration: number | null,
      createdAt: string  // ISO date string
    }
  ],
  currentTranscript: {
    id: string,
    filename: string,
    text: string,
    language: string,
    createdAt: string
  } | null,
  ui: {
    isTranscribing: boolean,
    uploadProgress: number,
    isRecording: boolean,
    recordingTime: number
  },
  filters: {
    searchQuery: string,
    sortBy: 'date' | 'filename',
    sortOrder: 'asc' | 'desc'
  }
}
```

## Error Handling

### Frontend Error Scenarios

1. **File Upload Errors**
   - Invalid format: Show toast "Please upload .mp3, .wav, or .m4a files"
   - File too large: Show toast "File must be under 25MB"
   - Network error: Show toast "Upload failed. Check your connection"

2. **Recording Errors**
   - Mic permission denied: Show toast "Microphone access required"
   - Recording failed: Show toast "Recording failed. Try again"
   - Browser not supported: Show message "Your browser doesn't support recording"

3. **Transcription Errors**
   - Backend error: Show toast "Transcription failed. Please try again"
   - Timeout: Show toast "Transcription is taking longer than expected"

4. **History Errors**
   - Load failed: Show toast "Failed to load history"
   - Delete failed: Show toast "Failed to delete transcript"

### Backend Error Handling

**Middleware Stack:**
```javascript
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(requestLogger);  // Log all requests

// Routes
app.use('/api', routes);

// Error handling middleware
app.use(errorHandler);
app.use(notFoundHandler);
```

**Error Handler:**
```javascript
function errorHandler(err, req, res, next) {
  logger.error(`Error: ${err.message}`, {
    stack: err.stack,
    url: req.url,
    method: req.method
  });
  
  // Multer errors
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File size exceeds 25MB limit'
      });
    }
  }
  
  // Mongoose errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }
  
  // Default error
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
}
```

**Cleanup on Error:**
- Delete temporary files if transcription fails
- Close database connections gracefully
- Log full error context for debugging

### Python Error Handling

```python
try:
    model = whisper.load_model("base")
    result = model.transcribe(file_path)
    # ... success handling
except FileNotFoundError:
    print(json.dumps({"success": False, "error": "Audio file not found"}))
except Exception as e:
    print(json.dumps({"success": False, "error": f"Transcription error: {str(e)}"}))
    sys.exit(1)
```

## Testing Strategy

### Frontend Testing

**Unit Tests (Jest + React Testing Library):**
- Component rendering tests
- User interaction simulations
- State management validation
- API call mocking

**Test Files:**
```
src/
  components/
    __tests__/
      AudioUploader.test.jsx
      RecordAudio.test.jsx
      TranscriptionResult.test.jsx
      TranscriptHistory.test.jsx
```

**Example Test:**
```javascript
describe('AudioUploader', () => {
  it('validates file format', () => {
    const { getByTestId } = render(<AudioUploader />);
    const input = getByTestId('file-input');
    
    const invalidFile = new File([''], 'test.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [invalidFile] } });
    
    expect(screen.getByText(/invalid file format/i)).toBeInTheDocument();
  });
});
```

### Backend Testing

**Unit Tests (Jest):**
- WhisperService methods
- API endpoint handlers
- Validation functions
- Error handling

**Integration Tests:**
- Full API request/response cycles
- Database operations
- File upload flow
- Python subprocess communication

**Test Files:**
```
backend/
  tests/
    unit/
      whisperService.test.js
      validation.test.js
    integration/
      transcribe.test.js
      transcripts.test.js
```

**Example Test:**
```javascript
describe('POST /api/transcribe', () => {
  it('returns transcription for valid audio file', async () => {
    const response = await request(app)
      .post('/api/transcribe')
      .attach('audio', 'test/fixtures/sample.mp3')
      .expect(200);
    
    expect(response.body.success).toBe(true);
    expect(response.body.data.text).toBeDefined();
  });
});
```

### Python Testing

**Unit Tests (pytest):**
- Whisper model loading
- Audio file processing
- JSON output formatting
- Error scenarios

**Test File:**
```
backend/scripts/
  tests/
    test_transcribe.py
```

### End-to-End Testing

**Manual Testing Checklist:**
- [ ] Upload .mp3 file and verify transcription
- [ ] Upload .wav file and verify transcription
- [ ] Upload .m4a file and verify transcription
- [ ] Record audio and verify transcription
- [ ] View transcription history
- [ ] Search transcripts
- [ ] Delete transcript
- [ ] Download transcript as .txt
- [ ] Test on mobile device
- [ ] Test with large file (near 25MB limit)
- [ ] Test with invalid file format
- [ ] Test with no internet connection

## UI/UX Design Specifications

### Color Palette

```css
:root {
  /* Primary Colors */
  --color-background: #000000;
  --color-surface: #1a1a1a;
  --color-surface-elevated: #2a2a2a;
  
  /* Accent Colors */
  --color-primary: #EC4899;      /* Pink-500 */
  --color-primary-hover: #DB2777; /* Pink-600 */
  --color-primary-light: #F9A8D4; /* Pink-300 */
  
  /* Text Colors */
  --color-text-primary: #FFFFFF;
  --color-text-secondary: #A3A3A3;
  --color-text-tertiary: #737373;
  
  /* Status Colors */
  --color-success: #10B981;
  --color-error: #EF4444;
  --color-warning: #F59E0B;
  --color-info: #3B82F6;
  
  /* Border & Divider */
  --color-border: #404040;
}
```

### Typography

```css
/* Font Family */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Font Sizes */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Spacing System

```css
/* Tailwind spacing scale */
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
```

### Component Styling

**Button Styles:**
```css
.btn-primary {
  background: var(--color-primary);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: var(--color-primary-hover);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(236, 72, 153, 0.3);
}
```

**Card Styles:**
```css
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 0.75rem;
  padding: 1.5rem;
  transition: all 0.2s;
}

.card:hover {
  border-color: var(--color-primary);
  box-shadow: 0 4px 20px rgba(236, 72, 153, 0.1);
}
```

### Layout Structure

```
┌─────────────────────────────────────────┐
│           Header (80px)                 │
│  Logo + "Audio Mind" Title              │
├─────────────────────────────────────────┤
│                                         │
│  ┌───────────────┬──────────────────┐  │
│  │               │                  │  │
│  │  Upload/      │   Transcription  │  │
│  │  Record       │   Result         │  │
│  │  Section      │   Display        │  │
│  │  (40%)        │   (60%)          │  │
│  │               │                  │  │
│  └───────────────┴──────────────────┘  │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  Search Bar                     │   │
│  ├─────────────────────────────────┤   │
│  │  Transcript History List        │   │
│  │  - Item 1                       │   │
│  │  - Item 2                       │   │
│  │  - Item 3                       │   │
│  └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

**Responsive Breakpoints:**
- Mobile: < 640px (stack vertically)
- Tablet: 640px - 1024px (2-column grid)
- Desktop: > 1024px (3-column grid with sidebar)

### Animations

**Loading Spinner:**
```css
@keyframes spin {
  to { transform: rotate(360deg); }
}

.spinner {
  animation: spin 1s linear infinite;
}
```

**Fade In:**
```css
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.fade-in {
  animation: fadeIn 0.3s ease-out;
}
```

**Pulse (Recording Indicator):**
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.recording-indicator {
  animation: pulse 1.5s ease-in-out infinite;
}
```

## Deployment Considerations

### Frontend Deployment (Vercel)

**Build Configuration:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

**Environment Variables:**
```
VITE_API_URL=https://api.audiomind.com
```

### Backend Deployment (Render/Railway)

**Build Configuration:**
```json
{
  "buildCommand": "npm install && pip3 install -r requirements.txt",
  "startCommand": "node server.js"
}
```

**Environment Variables:**
```
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://...
PYTHON_PATH=/usr/bin/python3
MAX_FILE_SIZE=26214400
UPLOAD_DIR=/tmp/uploads
```

**Python Dependencies (requirements.txt):**
```
openai-whisper==20231117
torch==2.0.1
numpy==1.24.3
```

### Database Setup (MongoDB Atlas)

**Connection String:**
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/audiomind?retryWrites=true&w=majority
```

**Collections:**
- `transcripts`: Main transcription records

**Indexes:**
```javascript
db.transcripts.createIndex({ createdAt: -1 });
db.transcripts.createIndex({ filename: "text", text: "text" });
```

### Performance Optimizations

1. **Frontend:**
   - Code splitting with React.lazy()
   - Image optimization
   - Gzip compression
   - CDN for static assets

2. **Backend:**
   - Response caching for GET /api/transcripts
   - Connection pooling for MongoDB
   - Rate limiting (100 requests/15min per IP)
   - File size limits enforced

3. **Whisper:**
   - Model caching (load once, reuse)
   - Async processing with queue system (future enhancement)
   - GPU acceleration if available

## Security Considerations

1. **File Upload Security:**
   - Validate MIME types server-side
   - Sanitize filenames
   - Store files outside web root
   - Implement virus scanning (future enhancement)

2. **API Security:**
   - CORS configuration for allowed origins
   - Rate limiting per IP
   - Input validation and sanitization
   - Helmet.js for security headers

3. **Database Security:**
   - Use environment variables for credentials
   - Enable MongoDB authentication
   - Implement connection encryption (TLS)
   - Regular backups

4. **Python Subprocess:**
   - Validate file paths to prevent injection
   - Timeout limits to prevent hanging
   - Capture and sanitize error messages

## Future Enhancements

1. **User Authentication:**
   - JWT-based auth
   - User-specific transcript history
   - Usage quotas

2. **Advanced Features:**
   - Real-time transcription streaming
   - Multiple language support
   - Speaker diarization
   - Timestamp markers in transcript

3. **Performance:**
   - Queue system for batch processing
   - WebSocket for real-time progress
   - GPU acceleration for Whisper

4. **Analytics:**
   - Usage statistics dashboard
   - Transcription accuracy metrics
   - Performance monitoring
