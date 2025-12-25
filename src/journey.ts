/**
 * Direct function exports for journey tracking
 * 
 * These functions can be used anywhere (client components, server components, 
 * API routes, etc.) without requiring React hooks.
 * 
 * Note: These functions work on the client side. On the server side, they will
 * be no-ops (they won't throw errors but won't track anything).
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
  // Check if we're in a server environment
  if (typeof window === "undefined") {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[user-journey-analytics] trackAction called on server side. " +
        "Tracking only works in client components. This is a no-op on the server."
      );
    }
    return;
  }

  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) return;

  const page = window.location.pathname + (window.location.search || "");
  journeyStore.addAction(page, action, metadata);
}

/**
 * Export the current journey data
 * 
 * Journey tracking happens client-side (in the browser), so journey data is stored
 * in browser storage (localStorage/sessionStorage). On the server, there is no
 * journey data to export, so this returns an empty structure.
 * 
 * **Note:** This function should be called from client components where the actual
 * journey data exists. Calling it on the server will return empty data.
 * 
 * @param devOnly - If true, only exports when NODE_ENV === "development"
 * @returns Journey data object (empty on server-side since tracking is client-side only)
 * 
 * @example
 * import { exportJourney } from "user-journey-analytics";
 * 
 * // In a client component
 * const journeyData = exportJourney();
 * console.log(journeyData.pages);
 */
export function exportJourney(devOnly?: boolean): JourneyData {
  // Check if we're in a server environment
  // Journey data is stored client-side, so there's nothing to export on the server
  if (typeof window === "undefined") {
    // Return empty journey data on server (tracking is client-side only)
    return {
      pages: [],
      actions: [],
      pageVisits: [],
      timestamps: {},
      sessionStart: Date.now(),
    };
  }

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
  // Check if we're in a server environment
  if (typeof window === "undefined") {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[user-journey-analytics] clearJourney called on server side. " +
        "Clearing only works in client components. This is a no-op on the server."
      );
    }
    return;
  }

  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) return;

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
  // Check if we're in a server environment
  if (typeof window === "undefined") {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[user-journey-analytics] flush called on server side. " +
        "Flushing only works in client components. This is a no-op on the server."
      );
    }
    return;
  }

  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) return;

  await journeyStore.flush();
}

