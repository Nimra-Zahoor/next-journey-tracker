"use client";

import { journeyStore } from "./store";
import type { UseJourneyReturn } from "./types";
import { isDevelopmentMode } from "./utils";

/**
 * useJourney - Client Component Hook
 * 
 * This hook can only be used in client components (requires "use client" directive).
 * It provides functions to track actions and manage journey data.
 * 
 * Note: React hooks cannot be used in server components. If you need to use
 * this hook, ensure your component has "use client" at the top.
 * 
 * @param devOnly - If true, only tracks when NODE_ENV === "development"
 * @returns Object with trackAction, exportJourney, clearJourney, and flush methods
 * 
 * @example
 * "use client";
 * import { useJourney } from "user-journey-analytics";
 * 
 * export default function MyButton() {
 *   const { trackAction } = useJourney();
 *   return <button onClick={() => trackAction("Button Clicked")}>Click</button>;
 * }
 */
export function useJourney(devOnly?: boolean): UseJourneyReturn {
  // Check if we're in a server environment (hooks shouldn't be called here, but handle gracefully)
  const isServer = typeof window === "undefined";
  
  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());

  const trackAction = (action: string, metadata?: Record<string, unknown>) => {
    if (!shouldTrack) return;

    if (isServer) {
      // This should never happen in practice (hooks can't be called on server),
      // but provide a graceful no-op for safety
      if (process.env.NODE_ENV === "development") {
        console.warn(
          "[user-journey-analytics] trackAction called on server side. " +
          "Hooks can only be used in client components. Add 'use client' to your component."
        );
      }
      return;
    }

    const page = window.location.pathname + (window.location.search || "");
    journeyStore.addAction(page, action, metadata);
  };

  const exportJourney = () => {
    if (!shouldTrack || isServer) {
      // Return empty journey data on server or when tracking is disabled
      return {
        pages: [],
        actions: [],
        pageVisits: [],
        timestamps: {},
        sessionStart: Date.now(),
      };
    }
    return journeyStore.getData();
  };

  const clearJourney = () => {
    if (!shouldTrack || isServer) return;
    journeyStore.clear();
  };

  const flush = async () => {
    if (!shouldTrack || isServer) return;
    await journeyStore.flush();
  };

  return { trackAction, exportJourney, clearJourney, flush };
}
