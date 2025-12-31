// Main React exports (hook-free)
export { JourneyProvider } from "./JourneyProvider";
export { JourneyProviderClient } from "./JourneyProviderClient";
// Direct function exports (can be used anywhere - no hooks required)
export { trackPage, trackAction, exportJourney, clearJourney, flush } from "./journey";

// Optional Next.js exports (require Next.js peer dependency)
export { JourneyProviderNext } from "./JourneyProviderNext";
export { usePagesRouter } from "./usePagesRouter";

// Internal exports (for advanced usage)
export { Persistence } from "./persistence";
export { Session } from "./session";
export { Batcher } from "./batcher";

// Type exports
export type {
  JourneyAction,
  JourneyData,
  JourneyProviderProps,
  PageVisit,
  JourneyEvent,
  JourneyBatch,
  EventType,
} from "./types";
export type { UsePagesRouterOptions } from "./usePagesRouter";
