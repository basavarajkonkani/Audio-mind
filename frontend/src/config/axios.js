import axios from 'axios';
import logger from '../utils/logger';

// Create axios instance with baseURL from environment variable
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - log outgoing requests
axiosInstance.interceptors.request.use(
  (config) => {
    logger.debug(`API Request: ${config.method?.toUpperCase()} ${config.url}`, {
      method: config.method,
      url: config.url,
      baseURL: config.baseURL,
      headers: config.headers,
      params: config.params
    });
    return config;
  },
  (error) => {
    logger.error('API Request Error', {
      error: error.message,
      stack: error.stack
    });
    return Promise.reject(error);
  }
);

// Response interceptor - log responses and errors
axiosInstance.interceptors.response.use(
  (response) => {
    logger.debug(`API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, {
      status: response.status,
      statusText: response.statusText,
      data: response.data
    });
    return response;
  },
  (error) => {
    // Log API request failures
    if (error.response) {
      // Server responded with error status
      logger.logApiError(
        error.config?.url || 'unknown',
        error.config?.method?.toUpperCase() || 'unknown',
        error,
        error.response
      );
    } else if (error.request) {
      // Request made but no response received
      logger.error('API Request - No Response', {
        url: error.config?.url,
        method: error.config?.method,
        error: error.message,
        code: error.code
      });
    } else {
      // Error setting up request
      logger.error('API Request Setup Error', {
        error: error.message,
        stack: error.stack
      });
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
