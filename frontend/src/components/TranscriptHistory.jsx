import { useMemo } from 'react';

function TranscriptHistory({ transcripts, onSelect, onDelete, searchQuery }) {
  // Filter transcripts based on search query
  const filteredTranscripts = useMemo(() => {
    if (!searchQuery || searchQuery.trim() === '') {
      return transcripts;
    }

    const query = searchQuery.toLowerCase();
    return transcripts.filter(
      (transcript) =>
        transcript.filename.toLowerCase().includes(query) ||
        transcript.text.toLowerCase().includes(query)
    );
  }, [transcripts, searchQuery]);

  // Group transcripts by date categories
  const groupedTranscripts = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const groups = {
      today: [],
      yesterday: [],
      older: []
    };

    filteredTranscripts.forEach((transcript) => {
      const transcriptDate = new Date(transcript.createdAt);
      const transcriptDay = new Date(
        transcriptDate.getFullYear(),
        transcriptDate.getMonth(),
        transcriptDate.getDate()
      );

      if (transcriptDay.getTime() === today.getTime()) {
        groups.today.push(transcript);
      } else if (transcriptDay.getTime() === yesterday.getTime()) {
        groups.yesterday.push(transcript);
      } else {
        groups.older.push(transcript);
      }
    });

    return groups;
  }, [filteredTranscripts]);

  // Highlight search terms in text
  const highlightText = (text, query) => {
    if (!query || query.trim() === '') {
      return text;
    }

    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark
          key={index}
          className="bg-primary text-white px-1 rounded"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Render transcript item
  const renderTranscriptItem = (transcript) => (
    <div
      key={transcript.id}
      className="flex items-center justify-between p-3 bg-surface-elevated rounded-lg hover:bg-surface border border-transparent hover:border-primary transition-all cursor-pointer group hover-lift fade-in"
      onClick={() => onSelect(transcript)}
    >
      <div className="flex-1 min-w-0">
        <p className="text-text-primary font-medium truncate">
          {highlightText(transcript.filename, searchQuery)}
        </p>
        <p className="text-sm text-text-secondary">
          {formatDate(transcript.createdAt)}
        </p>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          if (window.confirm('Are you sure you want to delete this transcript?')) {
            onDelete(transcript.id);
          }
        }}
        className="ml-4 px-3 py-1 text-sm bg-status-error hover:bg-red-600 text-white rounded transition-colors opacity-0 group-hover:opacity-100"
        aria-label="Delete transcript"
      >
        Delete
      </button>
    </div>
  );

  // Render date group
  const renderGroup = (title, transcripts) => {
    if (transcripts.length === 0) return null;

    return (
      <div key={title} className="mb-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
          {title}
        </h3>
        <div className="space-y-2">
          {transcripts.map(renderTranscriptItem)}
        </div>
      </div>
    );
  };

  // Empty state
  if (transcripts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center fade-in">
        <div className="relative mb-6">
          <div className="w-20 h-20 bg-surface-elevated rounded-full flex items-center justify-center pulse">
            <svg
              className="w-10 h-10 text-text-tertiary"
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
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center bounce">
            <span className="text-white text-xs font-bold">+</span>
          </div>
        </div>
        <p className="text-text-secondary text-lg font-semibold mb-2">No transcripts yet</p>
        <p className="text-text-tertiary text-sm max-w-sm">
          Upload or record audio to create your first transcript and it will appear here
        </p>
      </div>
    );
  }

  // No search results
  if (filteredTranscripts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center fade-in">
        <div className="relative mb-6">
          <div className="w-20 h-20 bg-surface-elevated rounded-full flex items-center justify-center scale-in">
            <svg
              className="w-10 h-10 text-text-tertiary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
        <p className="text-text-secondary text-lg font-semibold mb-2">No results found</p>
        <p className="text-text-tertiary text-sm max-w-sm">
          Try adjusting your search query or clear the search to see all transcripts
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-all hover-lift"
        >
          Clear Search
        </button>
      </div>
    );
  }

  return (
    <div className="fade-in">
      {renderGroup('Today', groupedTranscripts.today)}
      {renderGroup('Yesterday', groupedTranscripts.yesterday)}
      {renderGroup('Older', groupedTranscripts.older)}
    </div>
  );
}

export default TranscriptHistory;
