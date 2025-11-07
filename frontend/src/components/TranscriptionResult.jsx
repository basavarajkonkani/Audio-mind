/**
 * Transcription Result Component
 * 
 * Displays the transcribed text with metadata and action buttons.
 * Shows an empty state when no transcript is available.
 * 
 * Features:
 * - Formatted text display with word/character count
 * - Copy to clipboard functionality
 * - Download as .txt file
 * - Timestamp and language display
 * - Empty state with helpful message
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Object|null} props.transcript - The transcript object to display
 * @param {string} props.transcript.id - MongoDB ObjectId
 * @param {string} props.transcript.filename - Original audio filename
 * @param {string} props.transcript.text - Transcribed text content
 * @param {string} props.transcript.language - Detected language code
 * @param {Date} props.transcript.createdAt - Creation timestamp
 * @returns {JSX.Element} Transcript display with actions or empty state
 */

import { toast } from 'react-toastify';

function TranscriptionResult({ transcript }) {
  // If no transcript, show empty state with helpful message
  if (!transcript) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center fade-in">
        <div className="relative mb-6">
          <svg
            className="w-20 h-20 text-text-tertiary pulse"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full pulse-glow"></div>
        </div>
        <p className="text-text-secondary text-lg font-medium mb-2">
          No transcription yet
        </p>
        <p className="text-text-tertiary text-sm max-w-xs">
          Upload or record audio to get started with AI-powered transcription
        </p>
      </div>
    );
  }

  // Calculate word and character count
  const characterCount = transcript.text.length;
  const wordCount = transcript.text.trim().split(/\s+/).filter(word => word.length > 0).length;

  // Format timestamp
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInMinutes = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Copy to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transcript.text);
      toast.success('Copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy to clipboard');
    }
  };

  // Download as .txt file
  const handleDownload = () => {
    try {
      const blob = new Blob([transcript.text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Create filename from original filename or use default
      const filename = transcript.filename.replace(/\.[^/.]+$/, '') + '_transcript.txt';
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('Transcript downloaded!');
    } catch (error) {
      console.error('Failed to download:', error);
      toast.error('Failed to download transcript');
    }
  };

  return (
    <div className="fade-in">
      {/* Header with metadata */}
      <div className="mb-4 pb-4 border-b border-border">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-text-primary truncate">
              {transcript.filename}
            </h3>
            <div className="flex items-center space-x-3 mt-1">
              <span className="text-sm text-text-secondary">
                {formatDate(transcript.createdAt)}
              </span>
              {transcript.language && (
                <>
                  <span className="text-text-tertiary">•</span>
                  <span className="text-sm text-text-secondary uppercase">
                    {transcript.language}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center space-x-4 mt-3">
          <div className="flex items-center space-x-2">
            <svg
              className="w-4 h-4 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span className="text-sm text-text-secondary">
              {wordCount} word{wordCount !== 1 ? 's' : ''}
            </span>
          </div>
          <span className="text-text-tertiary">•</span>
          <div className="flex items-center space-x-2">
            <svg
              className="w-4 h-4 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
              />
            </svg>
            <span className="text-sm text-text-secondary">
              {characterCount} character{characterCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Transcript text */}
      <div className="mb-4">
        <div className="bg-surface-elevated rounded-lg p-4 max-h-64 overflow-y-auto border border-border">
          <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
            {transcript.text}
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center space-x-3">
        <button
          onClick={handleCopy}
          className="flex items-center space-x-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-all hover:transform hover:-translate-y-0.5 hover:shadow-lg"
          style={{ boxShadow: '0 4px 12px rgba(236, 72, 153, 0.2)' }}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          <span>Copy</span>
        </button>

        <button
          onClick={handleDownload}
          className="flex items-center space-x-2 px-4 py-2 bg-surface-elevated hover:bg-surface border border-primary text-primary rounded-lg font-medium transition-all hover:transform hover:-translate-y-0.5 hover:shadow-lg"
          style={{ boxShadow: '0 4px 12px rgba(236, 72, 153, 0.1)' }}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          <span>Download</span>
        </button>
      </div>
    </div>
  );
}

export default TranscriptionResult;
