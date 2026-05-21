// Centralized configuration for local & deployed tunnels
export const API_BASE_URL = window.location.hostname.includes('localhost') || window.location.hostname.includes('127.0.0.1')
  ? 'http://localhost:8000'
  : 'https://great-sites-stay.loca.lt';

export const WS_BASE_URL = window.location.hostname.includes('localhost') || window.location.hostname.includes('127.0.0.1')
  ? 'ws://localhost:8000'
  : 'wss://great-sites-stay.loca.lt';
