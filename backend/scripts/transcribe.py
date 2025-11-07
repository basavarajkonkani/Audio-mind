#!/usr/bin/env python3
"""
Whisper Transcription Script for Audio Mind

This script provides a command-line interface to OpenAI Whisper for audio transcription.
It is designed to be called as a subprocess from the Node.js backend and communicates
via JSON output to stdout.

Usage:
    python3 transcribe.py <audio_file_path>

Input:
    - Command-line argument: Absolute path to audio file (.mp3, .wav, .m4a, .webm)

Output:
    - JSON to stdout with structure:
      Success: {"success": true, "text": "...", "language": "en"}
      Error: {"success": false, "error": "error message"}

Exit Codes:
    - 0: Success
    - 1: Error (file not found, model loading failed, transcription failed, etc.)

Model:
    - Uses Whisper "base" model (balanced speed and accuracy)
    - Model is downloaded automatically on first run (~140MB)
    - Alternative models: tiny (faster), small, medium, large (more accurate)

Requirements:
    - Python 3.9+
    - openai-whisper package
    - torch (PyTorch)
    - ffmpeg (system dependency)

Author: Audio Mind Team
"""

import sys
import json
import warnings

# Suppress warnings for cleaner JSON output to stdout
# Whisper and PyTorch can produce verbose warnings that interfere with JSON parsing
warnings.filterwarnings("ignore")

def transcribe_audio(file_path):
    """
    Transcribe Audio File Using OpenAI Whisper
    
    Loads the Whisper base model and transcribes the provided audio file.
    Returns results as JSON to stdout for consumption by Node.js backend.
    
    Process Flow:
    1. Validate file exists and is readable
    2. Load Whisper base model (cached after first load)
    3. Transcribe audio file
    4. Extract text and detected language
    5. Output JSON result to stdout
    
    Args:
        file_path (str): Absolute path to the audio file to transcribe
        
    Returns:
        None - Outputs JSON to stdout and exits
        
    Output Format:
        Success: {
            "success": true,
            "text": "Transcribed text content...",
            "language": "en"  # ISO language code
        }
        
        Error: {
            "success": false,
            "error": "Descriptive error message"
        }
    
    Raises:
        SystemExit: Always exits with code 0 (success) or 1 (error)
    """
    try:
        import whisper
        import os
        
        # Validate file exists
        if not os.path.exists(file_path):
            error_output = {
                "success": False,
                "error": "Audio file not found"
            }
            print(json.dumps(error_output))
            sys.exit(1)
        
        # Validate file is readable
        if not os.path.isfile(file_path):
            error_output = {
                "success": False,
                "error": "Path is not a valid file"
            }
            print(json.dumps(error_output))
            sys.exit(1)
        
        # Load Whisper base model
        try:
            model = whisper.load_model("base")
        except Exception as model_error:
            error_output = {
                "success": False,
                "error": f"Whisper model loading error: {str(model_error)}"
            }
            print(json.dumps(error_output))
            sys.exit(1)
        
        # Transcribe audio file
        try:
            result = model.transcribe(file_path)
        except Exception as transcribe_error:
            error_output = {
                "success": False,
                "error": f"Transcription processing error: {str(transcribe_error)}"
            }
            print(json.dumps(error_output))
            sys.exit(1)
        
        # Extract and validate results
        text = result.get("text", "").strip()
        language = result.get("language", "unknown")
        
        # Return JSON response
        output = {
            "success": True,
            "text": text,
            "language": language
        }
        print(json.dumps(output))
        
    except ImportError as import_error:
        error_output = {
            "success": False,
            "error": f"Whisper module import error: {str(import_error)}"
        }
        print(json.dumps(error_output))
        sys.exit(1)
        
    except FileNotFoundError:
        error_output = {
            "success": False,
            "error": "Audio file not found"
        }
        print(json.dumps(error_output))
        sys.exit(1)
        
    except Exception as e:
        error_output = {
            "success": False,
            "error": f"Unexpected error: {str(e)}"
        }
        print(json.dumps(error_output))
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "error": "No file path provided"}))
        sys.exit(1)
    
    file_path = sys.argv[1]
    transcribe_audio(file_path)
