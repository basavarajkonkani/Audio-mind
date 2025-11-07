import { useState } from 'react';

function Header({ title = 'Audio Mind' }) {
  return (
    <header className="bg-surface border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-opacity-95 fade-in">
      <div className="container mx-auto px-4 py-4 sm:py-6">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            {/* Logo - Audio Wave Icon */}
            <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-primary rounded-lg">
              <svg
                className="w-6 h-6 sm:w-7 sm:h-7 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </div>

            {/* Title */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-primary">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary hidden sm:block">
                AI-powered speech-to-text transcription
              </p>
            </div>
          </div>

          {/* Optional: Status indicator or user menu can go here */}
          <div className="flex items-center space-x-2">
            <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 bg-surface-elevated rounded-lg border border-border">
              <div className="w-2 h-2 bg-status-success rounded-full animate-pulse"></div>
              <span className="text-sm text-text-secondary">Ready</span>
            </div>
          </div>
        </div>

        {/* Mobile subtitle */}
        <p className="text-xs text-text-secondary mt-2 sm:hidden">
          AI-powered speech-to-text transcription
        </p>
      </div>
    </header>
  );
}

export default Header;
