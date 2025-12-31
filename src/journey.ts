/**
 * Direct function exports for journey tracking
 * 
 * These functions can be safely called from anywhere (client components, server components, 
 * API routes, etc.) without requiring React hooks.
 * 
 * IMPORTANT: Analytics tracking only works on the client-side (browser).
 * - Server components: Functions are safe to call but won't track anything (no-op)
 * - Client components: Full tracking functionality available
 * 
 * Journey data is stored in memory and synced to localStorage on the client.
 * Server-side calls won't persist or affect client-side tracking.
 */

import { journeyStore } from "./store";
import type { JourneyData } from "./types";
import { isDevelopmentMode } from "./utils";

/**
 * Track a page view manually
 * 
 * Use this function to manually track page navigation when auto-detection
 * isn't sufficient (e.g., with custom routing libraries).
 * 
 * NOTE: Only works on the client-side. Server component calls are no-ops.
 * 
 * @param path - The page path to track (e.g., "/about" or "/products?category=electronics")
 * @param devOnly - If true, only tracks when NODE_ENV === "development"
 * 
 * @example
 * import { trackPage } from "user-journey-analytics";
 * 
 * // Track page manually (client component only)
 * trackPage("/about");
 * trackPage("/products?category=electronics");
 */
export function trackPage(path: string, devOnly?: boolean): void {
  // Only track on client-side (browser)
  if (typeof window === "undefined") {
    return;
  }

  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) return;

  journeyStore.addPage(path);
}

/**
 * Track a user action
 * 
 * NOTE: Only works on the client-side. Server component calls are no-ops.
 * 
 * @param action - Description of the action being tracked
 * @param metadata - Optional metadata object to attach to the action
 * @param devOnly - If true, only tracks when NODE_ENV === "development"
 * 
 * @example
 * import { trackAction } from "user-journey-analytics";
 * 
 * // In a client component
 * trackAction("Button Clicked", { buttonId: "submit" });
 */
export function trackAction(
  action: string,
  metadata?: Record<string, unknown>,
  devOnly?: boolean
): void {
  // Only track on client-side (browser)
  if (typeof window === "undefined") {
    return;
  }

  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) return;

  // Get page path from browser
  const page = window.location.pathname + (window.location.search || "");

  journeyStore.addAction(page, action, metadata);
}

/**
 * Export the current journey data
 * 
 * NOTE: On the server, this returns empty data. Only client-side calls return
 * actual journey data from localStorage/memory.
 * 
 * @param devOnly - If true, only exports when NODE_ENV === "development"
 * @returns Journey data object (empty on server, populated on client)
 * 
 * @example
 * import { exportJourney } from "user-journey-analytics";
 * 
 * // In a client component
 * const journeyData = exportJourney();
 */
export function exportJourney(devOnly?: boolean): JourneyData {
  // On server, return empty data
  if (typeof window === "undefined") {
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

  // On client, return data from store (includes localStorage data)
  return journeyStore.getData();
}

/**
 * Clear all journey data
 * 
 * NOTE: Only works on the client-side. Server component calls are no-ops.
 * 
 * @param devOnly - If true, only clears when NODE_ENV === "development"
 * 
 * @example
 * import { clearJourney } from "user-journey-analytics";
 * 
 * // In a client component
 * clearJourney();
 */
export function clearJourney(devOnly?: boolean): void {
  // Only clear on client-side (browser)
  if (typeof window === "undefined") {
    return;
  }

  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());
  if (!shouldTrack) return;

  // Clears in-memory data and localStorage/sessionStorage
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

