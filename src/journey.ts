/**
 * Direct function exports for journey tracking
 * 
 * These functions can be used anywhere (client components, server components, 
 * API routes, etc.) without requiring React hooks.
 * 
 * Journey data is stored in memory and synced to localStorage on the client.
 * The same in-memory store is accessible from both server and client components,
 * making journey data available everywhere after the page loads in the browser.
 */

import { journeyStore } from "./store";
import type { JourneyData } from "./types";
import { isDevelopmentMode } from "./utils";

/**
 * Track a user action
 * 
 * @param action - Description of the action being tracked
 * @param metadata - Optional metadata object to attach to the action
 * @param devOnly - If true, only tracks when NODE_ENV === "development"
 * 
 * @example
 * import { trackAction } from "user-journey-analytics";
 * 
 * trackAction("Button Clicked", { buttonId: "submit" });
 */
export function trackAction(
  action: string,
  metadata?: Record<string, unknown>,
  devOnly?: boolean
): void {
  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) return;

  // Get page path - works on both server and client
  let page: string = "/";
  if (typeof window !== "undefined") {
    page = window.location.pathname + (window.location.search || "");
  }

  journeyStore.addAction(page, action, metadata);
}

/**
 * Export the current journey data
 * 
 * Works in both server and client components. Journey data is stored in memory
 * and synced to localStorage on the client. The same in-memory store is accessible
 * from both server and client components, making journey data available everywhere
 * after the page loads in the browser.
 * 
 * @param devOnly - If true, only exports when NODE_ENV === "development"
 * @returns Journey data object
 * 
 * @example
 * import { exportJourney } from "user-journey-analytics";
 * const journeyData = exportJourney(); // Works in both server and client components
 */
export function exportJourney(devOnly?: boolean): JourneyData {
  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) {
    return {
      pages: [],
      actions: [],
      pageVisits: [],
      timestamps: {},
      sessionStart: Date.now(),
    };
  }

  // Works in both server and client components - data is stored in memory
  // On the client, this includes data loaded from localStorage
  return journeyStore.getData();
}

/**
 * Clear all journey data
 * 
 * @param devOnly - If true, only clears when NODE_ENV === "development"
 * 
 * @example
 * import { clearJourney } from "user-journey-analytics";
 * 
 * clearJourney();
 */
export function clearJourney(devOnly?: boolean): void {
  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) return;

  // Works in both server and client components - clears in-memory data
  // On the client, also clears localStorage/sessionStorage
  journeyStore.clear();
}

/**
 * Manually flush events to the backend (if endpoint is configured)
 * 
 * @param devOnly - If true, only flushes when NODE_ENV === "development"
 * @returns Promise that resolves when flush is complete
 * 
 * @example
 * import { flush } from "user-journey-analytics";
 * 
 * await flush();
 */
export async function flush(devOnly?: boolean): Promise<void> {
  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) return;

  // Flush only works on client-side (needs browser APIs like fetch/sendBeacon for backend requests)
  if (typeof window === "undefined") {
    // On server, flush is a no-op since backend requests require browser APIs
    return;
  }

  await journeyStore.flush();
}

