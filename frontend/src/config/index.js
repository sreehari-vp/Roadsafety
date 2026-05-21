// Centralized environment configuration for API base URL and WebSocket URL
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const WS_URL = import.meta.env.VITE_WS_URL || '';

// Support alias for legacy compatibility
export const WS_BASE_URL = WS_URL;
