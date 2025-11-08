# Design Document - Language Selection Feature

## Overview

This design document details the implementation of manual language selection for the Audio Mind transcription system. The feature addresses the issue where Whisper's auto-detection incorrectly identifies audio language, particularly for regional Indian languages like Kannada. Users will be able to select their audio's language before transcription, ensuring accurate results.

### Key Design Principles

- **Minimal UI Changes**: Integrate seamlessly into existing interface without cluttering
- **Smart Defaults**: Auto-detect remains default, manual selection for edge cases
- **Persistence**: Remember user's language preference across sessions
- **Backward Compatible**: Existing transcriptions continue to work without language parameter

## Architecture

### System Flow with Language Selection

```mermaid
sequenceDiagram
    participant User
    participant LanguageSelector
    participant AudioUploader
    participant BackendAPI
    participant WhisperService
    participant PythonScript
    participant WhisperModel

    User->>LanguageSelector: Select language (e.g., Kannada)
    LanguageSelector->>localStorage: Save selection
    User->>AudioUploader: Upload audio file
    AudioUploader->>BackendAPI: POST /api/transcribe (file + language: "kn")
    BackendAPI->>WhisperService: transcribe(filePath, "kn")
    WhisperService->>PythonScript: spawn(transcribe.py, filePath, "kn")
    PythonScript->>WhisperModel: model.transcribe(file, language="kn")
    WhisperModel-->>PythonScript: {text, language: "kn"}
    PythonScript-->>WhisperService: JSON output
    WhisperService-->>BackendAPI: {text, language}
    BackendAPI->>Database: Save with selectedLanguage + detectedLanguage
    BackendAPI-->>AudioUploader: Transcription result
    AudioUploader-->>User: Display with language badge
```


## Components and Interfaces

### Frontend Components

#### 1. LanguageSelector Component (NEW)

**Location**: `frontend/src/components/LanguageSelector.jsx`

**Responsibility**: Provide language selection dropdown with persistence

**Props**:
```javascript
{
  value: string,              // Current language code (e.g., "kn", "auto")
  onChange: (code: string) => void,
  className?: string
}
```

**State**:
```javascript
{
  selectedLanguage: string,   // Current selection
  isOpen: boolean,            // Dropdown open state
  searchQuery: string         // Filter languages
}
```

**Supported Languages**:
```javascript
const LANGUAGES = [
  { code: 'auto', name: 'Auto-detect', native: '🌐 Auto', group: 'default' },
  
  // Indian Languages
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', group: 'indian' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', group: 'indian' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', group: 'indian' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', group: 'indian' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', group: 'indian' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', group: 'indian' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', group: 'indian' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', group: 'indian' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', group: 'indian' },
  { code: 'ur', name: 'Urdu', native: 'اردو', group: 'indian' },
  
  // Major World Languages
  { code: 'en', name: 'English', native: 'English', group: 'major' },
  { code: 'es', name: 'Spanish', native: 'Español', group: 'major' },
  { code: 'fr', name: 'French', native: 'Français', group: 'major' },
  { code: 'de', name: 'German', native: 'Deutsch', group: 'major' },
  { code: 'zh', name: 'Chinese', native: '中文', group: 'major' },
  { code: 'ja', name: 'Japanese', native: '日本語', group: 'major' },
  { code: 'ko', name: 'Korean', native: '한국어', group: 'major' },
  { code: 'ar', name: 'Arabic', native: 'العربية', group: 'major' },
  { code: 'ru', name: 'Russian', native: 'Русский', group: 'major' },
  { code: 'pt', name: 'Portuguese', native: 'Português', group: 'major' }
];
```

**Key Methods**:
```javascript
// Load saved language from localStorage
useEffect(() => {
  const saved = localStorage.getItem('selectedLanguage');
  if (saved) setSelectedLanguage(saved);
}, []);

// Save to localStorage on change
const handleLanguageChange = (code) => {
  setSelectedLanguage(code);
  localStorage.setItem('selectedLanguage', code);
  onChange(code);
};

// Filter languages by search query
const filteredLanguages = LANGUAGES.filter(lang =>
  lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
  lang.native.includes(searchQuery)
);
```

**UI Design**:
```jsx
<div className="language-selector">
  <label className="text-sm text-gray-400 mb-2">
    Transcription Language
    <HelpIcon tooltip="Select language for better accuracy with regional languages" />
  </label>
  
  <div className="relative">
    <button 
      onClick={() => setIsOpen(!isOpen)}
      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg
                 flex items-center justify-between hover:border-pink-500"
    >
      <span>{getCurrentLanguage().native}</span>
      <ChevronDownIcon />
    </button>
    
    {isOpen && (
      <div className="absolute z-10 w-full mt-2 bg-gray-800 border border-gray-700 
                      rounded-lg shadow-xl max-h-96 overflow-y-auto">
        <input
          type="text"
          placeholder="Search languages..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 bg-gray-900 border-b border-gray-700"
        />
        
        {/* Auto-detect option */}
        <div className="border-b border-gray-700">
          <LanguageOption language={LANGUAGES[0]} />
        </div>
        
        {/* Indian Languages */}
        <div className="py-2">
          <div className="px-4 py-1 text-xs text-gray-500 font-semibold">
            Indian Languages
          </div>
          {filteredLanguages
            .filter(l => l.group === 'indian')
            .map(lang => <LanguageOption key={lang.code} language={lang} />)
          }
        </div>
        
        {/* Major Languages */}
        <div className="py-2">
          <div className="px-4 py-1 text-xs text-gray-500 font-semibold">
            Other Languages
          </div>
          {filteredLanguages
            .filter(l => l.group === 'major')
            .map(lang => <LanguageOption key={lang.code} language={lang} />)
          }
        </div>
      </div>
    )}
  </div>
</div>
```


#### 2. AudioUploader Component (MODIFIED)

**Changes Required**:

Add language prop and include in upload request:

```javascript
// Props
{
  selectedLanguage: string,  // NEW: Language code from parent
  onTranscriptionStart: () => void,
  onTranscriptionComplete: (transcript) => void,
  onError: (error) => void
}

// Modified uploadFile method
const uploadFile = async () => {
  const formData = new FormData();
  formData.append('audio', selectedFile);
  formData.append('language', selectedLanguage);  // NEW: Include language
  
  try {
    const response = await axios.post('/api/transcribe', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    onTranscriptionComplete(response.data.data);
  } catch (error) {
    onError(error.response?.data?.error || 'Upload failed');
  }
};
```

#### 3. RecordAudio Component (MODIFIED)

**Changes Required**:

Add language prop and include in recording upload:

```javascript
// Props
{
  selectedLanguage: string,  // NEW: Language code from parent
  onTranscriptionStart: () => void,
  onTranscriptionComplete: (transcript) => void,
  onError: (error) => void
}

// Modified sendRecording method
const sendRecording = async (audioBlob) => {
  const formData = new FormData();
  const audioFile = new File([audioBlob], 'recording.webm', { type: 'audio/webm' });
  formData.append('audio', audioFile);
  formData.append('language', selectedLanguage);  // NEW: Include language
  
  try {
    const response = await axios.post('/api/transcribe', formData);
    onTranscriptionComplete(response.data.data);
  } catch (error) {
    onError(error.response?.data?.error || 'Recording upload failed');
  }
};
```

#### 4. TranscriptionResult Component (MODIFIED)

**Changes Required**:

Display language badge with selected/detected language:

```javascript
// Props
{
  transcript: {
    id: string,
    filename: string,
    text: string,
    language: string,           // Detected language
    selectedLanguage: string,   // NEW: User-selected language
    createdAt: Date
  },
  onDownload: () => void
}

// UI Addition
<div className="flex items-center gap-2 mb-4">
  <span className="text-sm text-gray-400">Language:</span>
  
  {transcript.selectedLanguage === 'auto' ? (
    <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm">
      🌐 Auto-detected: {getLanguageName(transcript.language)}
    </span>
  ) : (
    <span className="px-3 py-1 bg-pink-500/20 text-pink-400 rounded-full text-sm">
      ✓ {getLanguageName(transcript.selectedLanguage)}
    </span>
  )}
</div>
```

#### 5. App Component (MODIFIED)

**Changes Required**:

Add language state and pass to child components:

```javascript
// State
const [selectedLanguage, setSelectedLanguage] = useState('auto');

// JSX
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  <div className="space-y-6">
    {/* NEW: Language Selector */}
    <LanguageSelector
      value={selectedLanguage}
      onChange={setSelectedLanguage}
    />
    
    {/* Modified: Pass language prop */}
    <AudioUploader
      selectedLanguage={selectedLanguage}
      onTranscriptionStart={() => setIsTranscribing(true)}
      onTranscriptionComplete={handleNewTranscript}
      onError={handleError}
    />
    
    {/* Modified: Pass language prop */}
    <RecordAudio
      selectedLanguage={selectedLanguage}
      onTranscriptionStart={() => setIsTranscribing(true)}
      onTranscriptionComplete={handleNewTranscript}
      onError={handleError}
    />
  </div>
  
  <div>
    {currentTranscript && (
      <TranscriptionResult
        transcript={currentTranscript}
        onDownload={handleDownload}
      />
    )}
  </div>
</div>
```

### Backend API Changes

#### POST /api/transcribe (MODIFIED)

**Request**:
```javascript
Content-Type: multipart/form-data
Body: {
  audio: File,
  language: string  // NEW: Language code or "auto"
}
```

**Route Handler** (`backend/src/routes/transcripts.js`):
```javascript
router.post('/transcribe', upload.single('audio'), async (req, res) => {
  try {
    const file = req.file;
    const selectedLanguage = req.body.language || 'auto';  // NEW: Extract language
    
    // Validate language code
    const validLanguages = ['auto', 'en', 'hi', 'kn', 'ta', 'te', 'ml', 'bn', 
                           'mr', 'gu', 'pa', 'ur', 'es', 'fr', 'de', 'zh', 
                           'ja', 'ko', 'ar', 'ru', 'pt'];
    
    if (!validLanguages.includes(selectedLanguage)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid language code'
      });
    }
    
    logger.info(`Transcription request received`, {
      filename: file.originalname,
      size: file.size,
      selectedLanguage  // NEW: Log language
    });
    
    // Validate file
    const validation = whisperService.validateAudioFile(file);
    if (!validation.isValid) {
      await whisperService.cleanupTempFile(file.path);
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }
    
    // Transcribe with language parameter
    const result = await whisperService.transcribe(
      file.path, 
      selectedLanguage  // NEW: Pass language to service
    );
    
    // Save to database with both selected and detected language
    const transcript = new Transcript({
      filename: file.originalname,
      text: result.text,
      language: result.language,           // Detected by Whisper
      selectedLanguage: selectedLanguage,  // NEW: User selection
      fileSize: file.size
    });
    
    await transcript.save();
    
    // Cleanup temp file
    await whisperService.cleanupTempFile(file.path);
    
    res.json({
      success: true,
      data: {
        id: transcript._id,
        filename: transcript.filename,
        text: transcript.text,
        language: transcript.language,
        selectedLanguage: transcript.selectedLanguage,  // NEW: Return both
        createdAt: transcript.createdAt
      }
    });
    
  } catch (error) {
    logger.error(`Transcription error: ${error.message}`);
    if (req.file) {
      await whisperService.cleanupTempFile(req.file.path);
    }
    res.status(500).json({
      success: false,
      error: 'Transcription failed'
    });
  }
});
```


### Backend Services

#### WhisperService (MODIFIED)

**Location**: `backend/src/services/whisperService.js`

**Modified transcribe method**:
```javascript
/**
 * Transcribe Audio File Using Whisper AI with Language Selection
 * 
 * @param {string} filePath - Absolute path to the audio file
 * @param {string} language - Language code ('auto', 'en', 'kn', etc.)
 * @returns {Promise<Object>} Transcription result with text and language
 */
async transcribe(filePath, language = 'auto') {
  logger.info(`Starting Whisper transcription`, {
    filePath,
    selectedLanguage: language,
    pythonCommand: this.pythonCommand,
    scriptPath: this.scriptPath
  });
  
  const startTime = Date.now();

  return new Promise((resolve, reject) => {
    // Build arguments array
    const args = [this.scriptPath, filePath];
    
    // Add language argument if not auto-detect
    if (language && language !== 'auto') {
      args.push(language);  // NEW: Pass language to Python script
    }
    
    // Spawn Python subprocess with language argument
    const python = spawn(this.pythonCommand, args);

    let output = '';
    let errorOutput = '';
    let timeoutId;

    logger.debug(`Python subprocess spawned with PID: ${python.pid}`, {
      args
    });

    // ... rest of the method remains the same (stdout, stderr, close handlers)
    
    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    python.on('close', (code) => {
      clearTimeout(timeoutId);
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);

      if (code !== 0) {
        logger.error(`Python process exited with error`, {
          exitCode: code,
          errorOutput,
          selectedLanguage: language
        });
        reject(new Error(errorOutput || 'Transcription failed'));
        return;
      }

      try {
        const result = JSON.parse(output);
        
        if (!result.success) {
          reject(new Error(result.error || 'Transcription failed'));
          return;
        }

        logger.info(`Transcription completed`, {
          duration: `${duration}s`,
          selectedLanguage: language,
          detectedLanguage: result.language,
          textLength: result.text.length
        });
        
        resolve({
          text: result.text,
          language: result.language
        });
      } catch (parseError) {
        logger.error(`Failed to parse Python output`, {
          parseError: parseError.message,
          rawOutput: output.substring(0, 500)
        });
        reject(new Error('Invalid JSON response'));
      }
    });

    python.on('error', (error) => {
      clearTimeout(timeoutId);
      logger.error(`Failed to spawn Python process`, {
        error: error.message
      });
      reject(new Error(`Failed to start transcription: ${error.message}`));
    });

    timeoutId = setTimeout(() => {
      python.kill('SIGTERM');
      reject(new Error('Transcription timeout'));
    }, this.transcriptionTimeout);
  });
}
```

### Python Script Changes

#### transcribe.py (MODIFIED)

**Location**: `backend/scripts/transcribe.py`

**Modified implementation**:
```python
#!/usr/bin/env python3
"""
Whisper Transcription Script with Language Selection

Usage:
    python3 transcribe.py <audio_file_path> [language_code]

Arguments:
    audio_file_path: Path to audio file
    language_code: Optional ISO 639-1 language code (e.g., 'en', 'kn', 'hi')
                   If omitted, Whisper will auto-detect the language

Examples:
    python3 transcribe.py audio.mp3           # Auto-detect
    python3 transcribe.py audio.mp3 kn        # Force Kannada
    python3 transcribe.py audio.mp3 hi        # Force Hindi
"""

import sys
import json
import warnings

warnings.filterwarnings("ignore")

def transcribe_audio(file_path, language=None):
    """
    Transcribe audio with optional language specification
    
    Args:
        file_path (str): Path to audio file
        language (str, optional): ISO 639-1 language code
    """
    try:
        import whisper
        import os
        
        # Validate file exists
        if not os.path.exists(file_path):
            print(json.dumps({
                "success": False,
                "error": "Audio file not found"
            }))
            sys.exit(1)
        
        # Load Whisper model
        try:
            model = whisper.load_model("base")
        except Exception as model_error:
            print(json.dumps({
                "success": False,
                "error": f"Model loading error: {str(model_error)}"
            }))
            sys.exit(1)
        
        # Transcribe with or without language parameter
        try:
            # NEW: Pass language parameter if provided
            if language and language != 'auto':
                # Validate language code
                valid_languages = [
                    'en', 'hi', 'kn', 'ta', 'te', 'ml', 'bn', 'mr', 'gu', 'pa', 'ur',
                    'es', 'fr', 'de', 'zh', 'ja', 'ko', 'ar', 'ru', 'pt'
                ]
                
                if language not in valid_languages:
                    print(json.dumps({
                        "success": False,
                        "error": f"Invalid language code: {language}"
                    }))
                    sys.exit(1)
                
                # Transcribe with specified language
                result = model.transcribe(file_path, language=language)
            else:
                # Auto-detect language
                result = model.transcribe(file_path)
                
        except Exception as transcribe_error:
            print(json.dumps({
                "success": False,
                "error": f"Transcription error: {str(transcribe_error)}"
            }))
            sys.exit(1)
        
        # Extract results
        text = result.get("text", "").strip()
        detected_language = result.get("language", "unknown")
        
        # Return JSON response
        output = {
            "success": True,
            "text": text,
            "language": detected_language
        }
        print(json.dumps(output))
        
    except ImportError as import_error:
        print(json.dumps({
            "success": False,
            "error": f"Import error: {str(import_error)}"
        }))
        sys.exit(1)
        
    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": f"Unexpected error: {str(e)}"
        }))
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({
            "success": False,
            "error": "No file path provided"
        }))
        sys.exit(1)
    
    file_path = sys.argv[1]
    language = sys.argv[2] if len(sys.argv) > 2 else None  # NEW: Optional language arg
    
    transcribe_audio(file_path, language)
```


## Data Models

### Transcript Schema (MODIFIED)

**Location**: `backend/src/models/Transcript.js`

**Updated schema**:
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
    default: 'unknown',
    description: 'Language detected by Whisper'
  },
  selectedLanguage: {  // NEW FIELD
    type: String,
    default: 'auto',
    description: 'Language selected by user before transcription'
  },
  fileSize: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Indexes
transcriptSchema.index({ createdAt: -1 });
transcriptSchema.index({ filename: 'text', text: 'text' });
transcriptSchema.index({ selectedLanguage: 1 });  // NEW: Index for filtering by language

const Transcript = mongoose.model('Transcript', transcriptSchema);
```

### Frontend State (MODIFIED)

**App Component State**:
```javascript
{
  transcripts: [
    {
      id: string,
      filename: string,
      text: string,
      language: string,           // Detected language
      selectedLanguage: string,   // NEW: User-selected language
      fileSize: number,
      createdAt: string
    }
  ],
  currentTranscript: {
    id: string,
    filename: string,
    text: string,
    language: string,
    selectedLanguage: string,     // NEW
    createdAt: string
  } | null,
  selectedLanguage: string,       // NEW: Current language selection
  ui: {
    isTranscribing: boolean,
    uploadProgress: number,
    isRecording: boolean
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

1. **Invalid Language Selection**
   - Validation: Ensure language code is in supported list
   - Fallback: Default to 'auto' if invalid code detected
   - User feedback: No error shown (silent fallback)

2. **Language Persistence Failure**
   - If localStorage is unavailable, use session state only
   - No error shown to user
   - Log to console in development mode

3. **Backend Language Validation Error**
   - Show toast: "Invalid language selected. Using auto-detect."
   - Retry request with 'auto' language
   - Log error for debugging

### Backend Error Scenarios

1. **Invalid Language Code**
   - Return 400 error with message: "Invalid language code"
   - Log the invalid code for monitoring
   - Don't proceed with transcription

2. **Python Script Language Error**
   - Whisper may reject invalid language codes
   - Catch error and return descriptive message
   - Suggest using auto-detect mode

## UI/UX Design

### Language Selector Styling

**Component Design**:
```css
.language-selector {
  /* Container */
  margin-bottom: 1.5rem;
}

.language-selector label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #A3A3A3;
  margin-bottom: 0.5rem;
}

.language-dropdown-button {
  width: 100%;
  padding: 0.75rem 1rem;
  background: #1a1a1a;
  border: 1px solid #404040;
  border-radius: 0.5rem;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.2s;
}

.language-dropdown-button:hover {
  border-color: #EC4899;
  background: #2a2a2a;
}

.language-dropdown-menu {
  position: absolute;
  z-index: 50;
  width: 100%;
  margin-top: 0.5rem;
  background: #1a1a1a;
  border: 1px solid #404040;
  border-radius: 0.5rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  max-height: 24rem;
  overflow-y: auto;
}

.language-search {
  width: 100%;
  padding: 0.75rem 1rem;
  background: #0a0a0a;
  border: none;
  border-bottom: 1px solid #404040;
  color: white;
  outline: none;
}

.language-option {
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: background 0.15s;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.language-option:hover {
  background: #2a2a2a;
}

.language-option.selected {
  background: #EC4899;
  color: white;
}

.language-group-header {
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
  color: #737373;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
```

### Language Badge Styling

**In TranscriptionResult Component**:
```css
.language-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
}

.language-badge.auto-detected {
  background: rgba(59, 130, 246, 0.2);
  color: #60A5FA;
}

.language-badge.manually-selected {
  background: rgba(236, 72, 153, 0.2);
  color: #EC4899;
}
```

### Layout Integration

**Before (Current)**:
```
┌─────────────────────────────────┐
│  Upload Audio                   │
│  [Drop zone or click]           │
│  [Upload and Transcribe Button] │
└─────────────────────────────────┘
```

**After (With Language Selector)**:
```
┌─────────────────────────────────┐
│  Transcription Language         │
│  [🌐 Auto-detect ▼]            │
├─────────────────────────────────┤
│  Upload Audio                   │
│  [Drop zone or click]           │
│  [Upload and Transcribe Button] │
└─────────────────────────────────┘
```

### Mobile Responsive Design

**Mobile (< 640px)**:
- Language selector full width
- Dropdown menu full width
- Touch-friendly tap targets (min 44px height)

**Tablet (640px - 1024px)**:
- Language selector in grid with upload section
- Dropdown menu constrained to selector width

**Desktop (> 1024px)**:
- Language selector above upload/record sections
- Dropdown menu with max-width for readability

## Testing Strategy

### Frontend Testing

**Unit Tests for LanguageSelector**:
```javascript
describe('LanguageSelector', () => {
  it('renders with default auto-detect option', () => {
    const { getByText } = render(<LanguageSelector value="auto" onChange={jest.fn()} />);
    expect(getByText('🌐 Auto')).toBeInTheDocument();
  });
  
  it('saves selection to localStorage', () => {
    const onChange = jest.fn();
    const { getByText } = render(<LanguageSelector value="auto" onChange={onChange} />);
    
    fireEvent.click(getByText('🌐 Auto'));
    fireEvent.click(getByText('ಕನ್ನಡ'));
    
    expect(localStorage.getItem('selectedLanguage')).toBe('kn');
    expect(onChange).toHaveBeenCalledWith('kn');
  });
  
  it('filters languages by search query', () => {
    const { getByPlaceholderText, queryByText } = render(
      <LanguageSelector value="auto" onChange={jest.fn()} />
    );
    
    const searchInput = getByPlaceholderText('Search languages...');
    fireEvent.change(searchInput, { target: { value: 'Kannada' } });
    
    expect(queryByText('ಕನ್ನಡ')).toBeInTheDocument();
    expect(queryByText('हिन्दी')).not.toBeInTheDocument();
  });
});
```

**Integration Tests**:
```javascript
describe('Language Selection Flow', () => {
  it('includes language in transcription request', async () => {
    const mockAxios = jest.spyOn(axios, 'post');
    
    const { getByText, getByTestId } = render(<App />);
    
    // Select Kannada
    fireEvent.click(getByText('🌐 Auto'));
    fireEvent.click(getByText('ಕನ್ನಡ'));
    
    // Upload file
    const file = new File(['audio'], 'test.mp3', { type: 'audio/mp3' });
    const input = getByTestId('file-input');
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(mockAxios).toHaveBeenCalledWith(
        '/api/transcribe',
        expect.any(FormData),
        expect.any(Object)
      );
      
      const formData = mockAxios.mock.calls[0][1];
      expect(formData.get('language')).toBe('kn');
    });
  });
});
```

### Backend Testing

**Unit Tests for Language Validation**:
```javascript
describe('POST /api/transcribe with language', () => {
  it('accepts valid language code', async () => {
    const response = await request(app)
      .post('/api/transcribe')
      .attach('audio', 'test/fixtures/sample.mp3')
      .field('language', 'kn')
      .expect(200);
    
    expect(response.body.success).toBe(true);
    expect(response.body.data.selectedLanguage).toBe('kn');
  });
  
  it('rejects invalid language code', async () => {
    const response = await request(app)
      .post('/api/transcribe')
      .attach('audio', 'test/fixtures/sample.mp3')
      .field('language', 'invalid')
      .expect(400);
    
    expect(response.body.error).toBe('Invalid language code');
  });
  
  it('defaults to auto when language not provided', async () => {
    const response = await request(app)
      .post('/api/transcribe')
      .attach('audio', 'test/fixtures/sample.mp3')
      .expect(200);
    
    expect(response.body.data.selectedLanguage).toBe('auto');
  });
});
```

### Python Testing

**Test Language Parameter**:
```python
def test_transcribe_with_language():
    """Test transcription with specified language"""
    result = subprocess.run(
        ['python3', 'transcribe.py', 'test_audio.mp3', 'kn'],
        capture_output=True,
        text=True
    )
    
    output = json.loads(result.stdout)
    assert output['success'] == True
    assert output['language'] == 'kn'

def test_transcribe_auto_detect():
    """Test transcription with auto-detect"""
    result = subprocess.run(
        ['python3', 'transcribe.py', 'test_audio.mp3'],
        capture_output=True,
        text=True
    )
    
    output = json.loads(result.stdout)
    assert output['success'] == True
    assert 'language' in output
```

## Migration Strategy

### Database Migration

Since we're adding a new field `selectedLanguage` to existing documents:

**Migration Script** (`backend/scripts/migrate-add-language.js`):
```javascript
const mongoose = require('mongoose');
const Transcript = require('../src/models/Transcript');

async function migrate() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  // Update all existing transcripts to have selectedLanguage: 'auto'
  const result = await Transcript.updateMany(
    { selectedLanguage: { $exists: false } },
    { $set: { selectedLanguage: 'auto' } }
  );
  
  console.log(`Updated ${result.modifiedCount} transcripts`);
  
  await mongoose.disconnect();
}

migrate().catch(console.error);
```

**Run migration**:
```bash
node backend/scripts/migrate-add-language.js
```

### Backward Compatibility

- Existing API calls without `language` parameter will default to 'auto'
- Frontend will work with old backend (language ignored)
- Old transcripts will show "Auto-detected" badge

## Performance Considerations

1. **Language Selector Rendering**:
   - Use React.memo for LanguageOption components
   - Debounce search input (300ms)
   - Virtualize list if language count exceeds 50

2. **localStorage Access**:
   - Read once on mount
   - Write on change (synchronous, fast)
   - No performance impact

3. **Backend Processing**:
   - Language validation is O(1) with Set lookup
   - No additional database queries
   - Minimal overhead (<1ms)

4. **Python Script**:
   - Language parameter doesn't affect Whisper performance
   - May improve accuracy and speed by skipping detection

## Security Considerations

1. **Language Code Validation**:
   - Whitelist valid language codes
   - Reject any code not in whitelist
   - Prevent injection attacks via language parameter

2. **localStorage Security**:
   - Only store language code (no sensitive data)
   - Validate on read (fallback to 'auto')
   - No XSS risk with language codes

3. **Python Subprocess**:
   - Language code validated before passing to subprocess
   - No shell injection risk (using spawn with array args)
   - Timeout protection remains in place

## Future Enhancements

1. **Language Detection Confidence**:
   - Show confidence score from Whisper
   - Suggest manual selection if confidence < 80%

2. **Language-Specific Models**:
   - Use language-specific Whisper models for better accuracy
   - Download on-demand based on user selection

3. **Recent Languages**:
   - Track frequently used languages
   - Show "Recent" section in dropdown

4. **Bulk Language Change**:
   - Allow changing language for multiple transcripts
   - Re-transcribe with new language

5. **Language Analytics**:
   - Dashboard showing language distribution
   - Accuracy metrics per language
