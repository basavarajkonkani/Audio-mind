import { useState, useRef, useEffect } from 'react';
import axios from '../config/axios';
import { toast } from 'react-toastify';
import logger from '../utils/logger';

function RecordAudio({ onTranscriptionStart, onTranscriptionComplete, onError }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [browserSupported, setBrowserSupported] = useState(true);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);

  // Check browser support on mount
  useEffect(() => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setBrowserSupported(false);
      logger.error('Browser does not support getUserMedia API', {
        userAgent: navigator.userAgent,
        hasMediaDevices: !!navigator.mediaDevices
      });
      toast.error("Your browser doesn't support audio recording");
    }
    
    if (!window.MediaRecorder) {
      setBrowserSupported(false);
      logger.error('Browser does not support MediaRecorder API', {
        userAgent: navigator.userAgent
      });
      toast.error("Your browser doesn't support MediaRecorder API");
    }

    // Cleanup on unmount
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  // Start recording
  const startRecording = async () => {
    try {
      logger.info('Requesting microphone access');
      
      // Request microphone permissions
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      logger.info('Microphone access granted, starting recording');
      
      // Create MediaRecorder with audio/webm codec
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      // Collect audio chunks
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          logger.debug(`Audio chunk received: ${event.data.size} bytes`);
        }
      };

      // Handle recording stop
      mediaRecorder.onstop = () => {
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
        logger.info('Recording stopped, processing audio');
        
        // Create audio blob and upload
        handleRecordingComplete();
      };

      // Start recording
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Display info toast when recording starts
      toast.info('Recording started');

      // Start timer
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);

    } catch (error) {
      // Handle permission denied
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        logger.error('Microphone permission denied', {
          errorName: error.name,
          errorMessage: error.message
        });
        toast.error('Microphone access required. Please allow microphone permissions.');
      } else if (error.name === 'NotFoundError') {
        logger.error('No microphone found', {
          errorName: error.name,
          errorMessage: error.message
        });
        toast.error('No microphone found. Please connect a microphone.');
      } else {
        logger.logComponentError('RecordAudio', error, {
          action: 'startRecording'
        });
        toast.error('Failed to start recording. Please try again.');
      }
      
      if (onError) {
        onError(error);
      }
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Clear timer
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
  };

  // Handle recording complete and upload
  const handleRecordingComplete = async () => {
    // Create audio blob from chunks
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    
    logger.info('Recording complete, creating audio file', {
      blobSize: audioBlob.size,
      chunksCount: audioChunksRef.current.length
    });
    
    // Convert blob to File object with .webm extension
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `recording-${timestamp}.webm`;
    const audioFile = new File([audioBlob], fileName, { type: 'audio/webm' });

    // Upload file to backend
    await uploadFile(audioFile);
  };

  // Upload file to backend
  const uploadFile = async (file) => {
    setIsUploading(true);

    // Call onTranscriptionStart callback
    if (onTranscriptionStart) {
      onTranscriptionStart();
    }

    try {
      logger.info('Uploading recorded audio', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      });

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('audio', file);

      // Send POST request to backend
      const response = await axios.post('/api/transcribe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Handle successful response
      if (response.data.success) {
        const transcript = response.data.data;
        
        logger.info('Recording transcription successful', {
          transcriptId: transcript.id,
          fileName: transcript.filename,
          textLength: transcript.text.length
        });

        // Call onTranscriptionComplete callback
        if (onTranscriptionComplete) {
          onTranscriptionComplete(transcript);
        }

        // Reset recording time
        setRecordingTime(0);
      } else {
        throw new Error(response.data.error || 'Transcription failed');
      }
    } catch (error) {
      // Handle different error types
      let errorMessage = 'Upload failed. Please try again.';
      
      if (error.response) {
        // Backend returned an error response
        errorMessage = error.response.data?.error || errorMessage;
        logger.logComponentError('RecordAudio', error, {
          action: 'uploadFile',
          fileName: file.name,
          statusCode: error.response.status,
          responseData: error.response.data
        });
      } else if (error.request) {
        // Network error
        errorMessage = 'Network error. Please check your connection.';
        logger.error('Network error during recording upload', {
          fileName: file.name,
          error: error.message
        });
      } else {
        logger.logComponentError('RecordAudio', error, {
          action: 'uploadFile',
          fileName: file.name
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

  // Format recording time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Don't render if browser not supported
  if (!browserSupported) {
    return (
      <div className="bg-surface rounded-lg p-6 border border-border text-center">
        <svg
          className="mx-auto h-12 w-12 text-text-secondary mb-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        <p className="text-text-secondary">
          Your browser doesn't support audio recording
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Recording Indicator */}
      {isRecording && (
        <div className="bg-surface rounded-lg p-6 border border-primary fade-in">
          <div className="flex items-center justify-center space-x-4">
            {/* Pulse glow animation indicator */}
            <div className="relative">
              <div className="w-4 h-4 bg-status-error rounded-full pulse-glow"></div>
              <div className="absolute inset-0 w-4 h-4 bg-status-error rounded-full pulse"></div>
            </div>
            
            <div className="text-center">
              <p className="text-text-primary font-semibold pulse">Recording...</p>
              <p className="text-2xl font-mono text-primary">{formatTime(recordingTime)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Record Button */}
      <div className="flex flex-col items-center space-y-4">
        {!isRecording ? (
          <button
            onClick={startRecording}
            disabled={isUploading}
            className={`
              group relative w-20 h-20 rounded-full transition-all
              ${isUploading
                ? 'bg-surface-elevated cursor-not-allowed'
                : 'bg-primary hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30 hover:scale-105'
              }
            `}
          >
            <svg
              className="w-10 h-10 mx-auto text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
            </svg>
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="group relative w-20 h-20 rounded-full bg-status-error hover:bg-red-600 transition-all hover:shadow-lg hover:shadow-red-500/30 hover:scale-105"
          >
            <div className="w-8 h-8 mx-auto bg-white rounded"></div>
          </button>
        )}

        <p className="text-sm text-text-secondary text-center">
          {isUploading
            ? 'Transcribing...'
            : isRecording
            ? 'Click to stop recording'
            : 'Click to start recording'}
        </p>
      </div>

      {/* Instructions */}
      {!isRecording && !isUploading && (
        <div className="bg-surface rounded-lg p-4 border border-border">
          <p className="text-sm text-text-secondary text-center">
            Click the microphone button to start recording your voice. 
            Click again to stop and transcribe.
          </p>
        </div>
      )}
    </div>
  );
}

export default RecordAudio;
