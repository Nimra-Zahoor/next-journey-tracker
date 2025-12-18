/**
 * Safely check if we're in development mode
 * Works in both Node.js and browser environments
 */
export function isDevelopmentMode(): boolean {
  if (typeof process !== "undefined" && process.env) {
    return process.env.NODE_ENV === "development";
  }
  // Fallback: check if we're in a development-like environment
  if (typeof window !== "undefined") {
    return window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  }
  return false;
}

