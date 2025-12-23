"use client";

import { journeyStore } from "./store";
import type { UseJourneyReturn } from "./types";
import { isDevelopmentMode } from "./utils";

export function useJourney(devOnly?: boolean): UseJourneyReturn {
  // Check if tracking should be enabled
  const shouldTrack = devOnly === undefined || !devOnly || (devOnly && isDevelopmentMode());

  const trackAction = (action: string, metadata?: Record<string, unknown>) => {
    if (!shouldTrack) return;

    if (typeof window === "undefined") {
      console.warn("[user-journey-analytics] trackAction called on server side");
      return;
    }

    const page = window.location.pathname + (window.location.search || "");
    journeyStore.addAction(page, action, metadata);
  };

  const exportJourney = () => {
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
  };

  const clearJourney = () => {
    if (!shouldTrack) return;
    journeyStore.clear();
  };

  const flush = async () => {
    if (!shouldTrack) return;
    await journeyStore.flush();
  };

  return { trackAction, exportJourney, clearJourney, flush };
}
