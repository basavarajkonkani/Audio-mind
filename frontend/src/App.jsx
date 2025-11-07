/**
 * Audio Mind - Main Application Component
 * 
 * Root component that manages global state and coordinates all child components.
 * Handles transcript management, API communication, and user interactions.
 * 
 * Features:
 * - Audio file upload and browser recording
 * - Real-time transcription with loading states
 * - Transcript history with search functionality
 * - Toast notifications for user feedback
 * - Responsive layout for all screen sizes
 * 
 * State Management:
 * - transcripts: Array of all transcript records from database
 * - currentTranscript: Currently displayed transcript in result view
 * - isTranscribing: Loading state during transcription process
 * - searchQuery: Search filter text for transcript history
 * - isLoadingHistory: Loading state while fetching initial history
 * 
 * @component
 * @returns {JSX.Element} The main application layout
 */

import { useState, useEffect } from 'react';
import axios from './config/axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import logger from './utils/logger';
import Header from './components/Header';
import LoadingSpinner from './components/LoadingSpinner';
import SearchBar from './components/SearchBar';
import AudioUploader from './components/AudioUploader';
import RecordAudio from './components/RecordAudio';
import TranscriptionResult from './components/TranscriptionResult';
import TranscriptHistory from './components/TranscriptHistory';

function App() {
  // Global state management
  const [transcripts, setTranscripts] = useState([]); // All transcript records
  const [currentTranscript, setCurrentTranscript] = useState(null); // Currently displayed transcript
  const [isTranscribing, setIsTranscribing] = useState(false); // Transcription in progress
  const [searchQuery, setSearchQuery] = useState(''); // Search filter text
  const [isLoadingHistory, setIsLoadingHistory] = useState(true); // Initial history load state

  /**
   * Fetch transcripts on component mount
   * Loads initial transcript history from the API
   */
  useEffect(() => {
    fetchTranscripts();
  }, []);

  /**
   * Fetch All Transcripts from API
   * 
   * Retrieves all transcript records from the backend and updates state.
   * Displays error toast if the request fails. Sets loading state during fetch.
   * 
   * @async
   * @function fetchTranscripts
   */
  const fetchTranscripts = async () => {
    try {
      setIsLoadingHistory(true);
      logger.info('Fetching transcript history');
      const response = await axios.get('/api/transcripts');
      if (response.data.success) {
        setTranscripts(response.data.data);
        logger.info(`Loaded ${response.data.data.length} transcripts`);
      }
    } catch (error) {
      logger.logComponentError('App', error, {
        action: 'fetchTranscripts',
        endpoint: '/api/transcripts'
      });
      toast.error('Failed to load transcript history');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  /**
   * Handle Transcription Start
   * 
   * Called when user initiates transcription (upload or recording).
   * Sets loading state to show spinner and disable UI during processing.
   * 
   * @function handleTranscriptionStart
   */
  const handleTranscriptionStart = () => {
    setIsTranscribing(true);
  };

  /**
   * Handle New Transcript Completion
   * 
   * Called when transcription completes successfully. Adds the new transcript
   * to the history list, displays it in the result view, and shows success toast.
   * 
   * @function handleNewTranscript
   * @param {Object} transcript - The completed transcript object from API
   * @param {string} transcript.id - MongoDB ObjectId
   * @param {string} transcript.filename - Original audio filename
   * @param {string} transcript.text - Transcribed text content
   * @param {string} transcript.language - Detected language code
   * @param {Date} transcript.createdAt - Creation timestamp
   */
  const handleNewTranscript = (transcript) => {
    setTranscripts((prev) => [transcript, ...prev]);
    setCurrentTranscript(transcript);
    setIsTranscribing(false);
    toast.success('Transcription completed successfully!');
  };

  /**
   * Handle Transcription Error
   * 
   * Called when transcription fails (upload error, API error, etc.).
   * Resets loading state and logs error details for debugging.
   * Error toast is displayed by the child component.
   * 
   * @function handleTranscriptionError
   * @param {Error} error - The error object from failed transcription
   */
  const handleTranscriptionError = (error) => {
    setIsTranscribing(false);
    logger.logComponentError('App', error, {
      action: 'handleTranscriptionError',
      errorType: 'transcription'
    });
  };

  /**
   * Handle Transcript Deletion
   * 
   * Deletes a transcript from the database and removes it from local state.
   * If the deleted transcript is currently displayed, clears the result view.
   * Shows success or error toast based on API response.
   * 
   * @async
   * @function handleDeleteTranscript
   * @param {string} id - MongoDB ObjectId of the transcript to delete
   */
  const handleDeleteTranscript = async (id) => {
    try {
      logger.info(`Deleting transcript: ${id}`);
      const response = await axios.delete(`/api/transcript/${id}`);
      if (response.data.success) {
        setTranscripts((prev) => prev.filter((t) => t.id !== id));
        if (currentTranscript?.id === id) {
          setCurrentTranscript(null);
        }
        logger.info(`Transcript deleted successfully: ${id}`);
        toast.success('Transcript deleted successfully');
      }
    } catch (error) {
      logger.logComponentError('App', error, {
        action: 'handleDeleteTranscript',
        transcriptId: id,
        endpoint: `/api/transcript/${id}`
      });
      toast.error('Failed to delete transcript');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Toast Container with custom styling */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        toastStyle={{
          backgroundColor: '#1a1a1a',
          color: '#ffffff',
          borderRadius: '0.75rem',
          border: '1px solid #404040',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
        }}
        progressStyle={{
          background: 'linear-gradient(90deg, #EC4899, #DB2777)',
        }}
      />

      {/* Header Component */}
      <Header title="Audio Mind" />

      {/* Main Layout - Responsive Container */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl">

        {/* Two-column layout: Upload/Record (40%) and Transcription Result (60%) */}
        {/* Mobile: Stack vertically | Tablet: 2-column grid | Desktop: Optimized spacing */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6 mb-6 sm:mb-8">
          
          {/* Left Column: Upload and Record (40% - 2 cols on desktop) */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <div className="card fade-in">
              <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-text-primary">Upload Audio</h2>
              <AudioUploader
                onTranscriptionStart={handleTranscriptionStart}
                onTranscriptionComplete={handleNewTranscript}
                onError={handleTranscriptionError}
              />
            </div>

            <div className="card fade-in">
              <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-text-primary">Record Audio</h2>
              <RecordAudio
                onTranscriptionStart={handleTranscriptionStart}
                onTranscriptionComplete={handleNewTranscript}
                onError={handleTranscriptionError}
              />
            </div>
          </div>

          {/* Right Column: Transcription Result (60% - 3 cols on desktop) */}
          <div className="lg:col-span-3">
            <div className="card h-full fade-in">
              <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-text-primary">Transcription Result</h2>
              <div className="min-h-[200px] sm:min-h-[300px] transition-all duration-300">
                {isTranscribing ? (
                  <div className="fade-in">
                    <LoadingSpinner message="Transcribing your audio..." />
                  </div>
                ) : (
                  <div className="fade-in">
                    <TranscriptionResult transcript={currentTranscript} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Transcript History Section */}
        <div className="card fade-in">
          <div className="mb-4">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search transcripts..."
            />
          </div>

          <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-text-primary">Transcript History</h2>
          {isLoadingHistory ? (
            <div className="py-8">
              <LoadingSpinner message="Loading transcript history..." />
            </div>
          ) : (
            <TranscriptHistory
              transcripts={transcripts}
              onSelect={setCurrentTranscript}
              onDelete={handleDeleteTranscript}
              searchQuery={searchQuery}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
