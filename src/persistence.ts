import type { JourneyData } from "./types";

const DEFAULT_STORAGE_KEY = "user-journey-analytics";

/**
 * Persistence utility for saving and loading journey data from localStorage
 * Ensures journey data survives page refreshes
 */
export class Persistence {
  private storageKey: string;

  constructor(storageKey: string = DEFAULT_STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  /**
   * Save journey data to localStorage
   */
  save(data: JourneyData): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to save to localStorage:", error);
    }
  }

  /**
   * Load journey data from localStorage
   */
  load(): JourneyData | null {
    if (typeof window === "undefined") return null;

    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        return JSON.parse(saved) as JourneyData;
      }
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to load from localStorage:", error);
    }

    return null;
  }

  /**
   * Clear journey data from localStorage
   */
  clear(): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to clear localStorage:", error);
    }
  }

  /**
   * Check if persistence is available
   */
  isAvailable(): boolean {
    if (typeof window === "undefined") return false;

    try {
      const test = "__persistence_test__";
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }
}

