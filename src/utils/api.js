/**
 * Centralized API configuration.
 * Uses VITE_API_URL env variable in production, falls back to localhost for dev.
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const ROOT_URL = import.meta.env.VITE_ROOT_URL || 'http://localhost:5000';

export { API_BASE_URL, ROOT_URL };
