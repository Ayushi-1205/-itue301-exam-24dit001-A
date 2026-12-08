// Backend API base URL configured through Vite environment variables
// Falls back to localhost:5000 when VITE_API_URL is not set
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');
