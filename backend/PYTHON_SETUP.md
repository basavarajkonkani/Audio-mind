# Python Setup for Audio Mind

This guide will help you set up the Python environment for Whisper transcription.

## Prerequisites

- Python 3.9 or higher
- pip (Python package manager)
- FFmpeg (required by Whisper for audio processing)

## Install FFmpeg

### macOS
```bash
brew install ffmpeg
```

### Ubuntu/Debian
```bash
sudo apt update
sudo apt install ffmpeg
```

### Windows
Download from https://ffmpeg.org/download.html and add to PATH

## Install Python Dependencies

### Option 1: Using pip (Global Installation)

```bash
cd backend
pip3 install -r scripts/requirements.txt
```

### Option 2: Using Virtual Environment (Recommended)

```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r scripts/requirements.txt
```

## Verify Installation

Test the transcription script:

```bash
python3 scripts/transcribe.py
```

You should see:
```json
{"success": false, "error": "No file path provided"}
```

This confirms the script is working (it's just missing the audio file argument).

## Download Whisper Model

The first time you run a transcription, Whisper will automatically download the base model (~140MB). This is a one-time download.

## Troubleshooting

### "No module named 'whisper'"
```bash
pip3 install openai-whisper
```

### "No module named 'torch'"
```bash
pip3 install torch
```

### FFmpeg not found
Make sure FFmpeg is installed and available in your PATH:
```bash
ffmpeg -version
```

### Permission denied on transcribe.py
```bash
chmod +x scripts/transcribe.py
```

## Model Options

The default configuration uses the "base" model. You can change this in `scripts/transcribe.py`:

- `tiny` - Fastest, least accurate (~39M parameters)
- `base` - Good balance (~74M parameters) **[DEFAULT]**
- `small` - Better accuracy (~244M parameters)
- `medium` - High accuracy (~769M parameters)
- `large` - Best accuracy (~1550M parameters)

Larger models provide better accuracy but take longer to process.
