import type { JourneyData } from "./types";

const SESSION_STORAGE_KEY = "user-journey-analytics-session";
const SESSION_ID_KEY = "user-journey-analytics-session-id";

/**
 * Session utility for managing one journey per browser session
 * Uses sessionStorage to ensure data is cleared when the browser tab/window is closed
 */
export class Session {
  private sessionStorageKey: string;
  private sessionIdKey: string;
  private sessionId: string;

  constructor(sessionStorageKey: string = SESSION_STORAGE_KEY) {
    this.sessionStorageKey = sessionStorageKey;
    this.sessionIdKey = SESSION_ID_KEY;
    this.sessionId = this.getOrCreateSessionId();
  }

  /**
   * Get or create a unique session ID
   */
  private getOrCreateSessionId(): string {
    if (typeof window === "undefined") {
      return `session-${Date.now()}`;
    }

    try {
      let sessionId = sessionStorage.getItem(this.sessionIdKey);
      if (!sessionId) {
        sessionId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        sessionStorage.setItem(this.sessionIdKey, sessionId);
      }
      return sessionId;
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to get/create session ID:", error);
      return `session-${Date.now()}`;
    }
  }

  /**
   * Get the current session ID
   */
  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * Save journey data to sessionStorage
   * Journey survives page refresh but is cleared when tab/window closes
   */
  save(data: JourneyData): void {
    if (typeof window === "undefined") return;

    try {
      const sessionData = {
        ...data,
        sessionId: this.sessionId,
        sessionStart: data.sessionStart || Date.now(),
      };
      sessionStorage.setItem(this.sessionStorageKey, JSON.stringify(sessionData));
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to save to sessionStorage:", error);
    }
  }

  /**
   * Load journey data from sessionStorage
   */
  load(): JourneyData | null {
    if (typeof window === "undefined") return null;

    try {
      const saved = sessionStorage.getItem(this.sessionStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as JourneyData & { sessionId?: string };
        // Only load if it's from the same session
        if (parsed.sessionId === this.sessionId) {
          return parsed;
        } else {
          // Different session, clear old data
          this.clear();
          return null;
        }
      }
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to load from sessionStorage:", error);
    }

    return null;
  }

  /**
   * Clear journey data from sessionStorage
   */
  clear(): void {
    if (typeof window === "undefined") return;

    try {
      sessionStorage.removeItem(this.sessionStorageKey);
      // Optionally clear session ID to start fresh
      // sessionStorage.removeItem(this.sessionIdKey);
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to clear sessionStorage:", error);
    }
  }

  /**
   * Check if sessionStorage is available
   */
  isAvailable(): boolean {
    if (typeof window === "undefined") return false;

    try {
      const test = "__session_test__";
      sessionStorage.setItem(test, test);
      sessionStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if we're in a new session (tab was closed and reopened)
   */
  isNewSession(): boolean {
    if (typeof window === "undefined") return true;

    try {
      const savedId = sessionStorage.getItem(this.sessionIdKey);
      return !savedId || savedId !== this.sessionId;
    } catch {
      return true;
    }
  }
}

