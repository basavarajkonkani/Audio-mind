function LoadingSpinner({ message = 'Loading...', progress = null }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 fade-in">
      {/* Spinner */}
      <div className="relative">
        {/* Outer ring */}
        <div className="w-16 h-16 border-4 border-surface-elevated rounded-full"></div>
        
        {/* Spinning ring */}
        <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-primary rounded-full spinner"></div>
        
        {/* Inner pulsing dot */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
        </div>
      </div>

      {/* Message */}
      {message && (
        <p className="mt-4 text-text-secondary text-sm font-medium animate-pulse">
          {message}
        </p>
      )}

      {/* Progress indicator (optional) */}
      {progress !== null && (
        <div className="mt-3 w-48">
          <div className="w-full bg-surface-elevated rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            ></div>
          </div>
          <p className="text-xs text-text-tertiary text-center mt-1">
            {Math.round(progress)}%
          </p>
        </div>
      )}

      {/* Animated dots */}
      <div className="flex space-x-1 mt-2">
        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  );
}

export default LoadingSpinner;
