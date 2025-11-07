/**
 * Frontend Logger Utility
 * Provides centralized logging for errors, API failures, and validation errors
 */

const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

class Logger {
  constructor() {
    this.isDevelopment = import.meta.env.MODE === 'development';
  }

  /**
   * Format log message with timestamp and context
   */
  formatMessage(level, message, context = {}) {
    const timestamp = new Date().toISOString();
    return {
      timestamp,
      level,
      message,
      context,
      userAgent: navigator.userAgent,
      url: window.location.href
    };
  }

  /**
   * Log error to console
   */
  error(message, context = {}) {
    const logData = this.formatMessage(LOG_LEVELS.ERROR, message, context);
    console.error(`[${logData.timestamp}] [ERROR] ${message}`, logData);
    
    // In production, you could send this to a logging service
    // e.g., Sentry, LogRocket, etc.
    if (!this.isDevelopment) {
      // Example: sendToLoggingService(logData);
    }
  }

  /**
   * Log warning to console
   */
  warn(message, context = {}) {
    const logData = this.formatMessage(LOG_LEVELS.WARN, message, context);
    console.warn(`[${logData.timestamp}] [WARN] ${message}`, logData);
  }

  /**
   * Log info to console
   */
  info(message, context = {}) {
    if (this.isDevelopment) {
      const logData = this.formatMessage(LOG_LEVELS.INFO, message, context);
      console.info(`[${logData.timestamp}] [INFO] ${message}`, logData);
    }
  }

  /**
   * Log debug to console (only in development)
   */
  debug(message, context = {}) {
    if (this.isDevelopment) {
      const logData = this.formatMessage(LOG_LEVELS.DEBUG, message, context);
      console.debug(`[${logData.timestamp}] [DEBUG] ${message}`, logData);
    }
  }

  /**
   * Log API request failure
   */
  logApiError(endpoint, method, error, response = null) {
    const context = {
      endpoint,
      method,
      errorMessage: error.message,
      errorName: error.name,
      status: response?.status,
      statusText: response?.statusText,
      responseData: response?.data
    };

    this.error(`API request failed: ${method} ${endpoint}`, context);
  }

  /**
   * Log validation error
   */
  logValidationError(field, value, reason) {
    const context = {
      field,
      value: typeof value === 'string' ? value.substring(0, 100) : value,
      reason
    };

    this.warn(`Validation error: ${field}`, context);
  }

  /**
   * Log component error
   */
  logComponentError(componentName, error, additionalContext = {}) {
    const context = {
      component: componentName,
      errorMessage: error.message,
      errorName: error.name,
      stack: error.stack,
      ...additionalContext
    };

    this.error(`Error in component: ${componentName}`, context);
  }
}

// Export singleton instance
const logger = new Logger();
export default logger;
