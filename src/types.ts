import { ReactNode } from "react";

// Event types
export type EventType = "page_view" | "action" | "page_exit";

export interface JourneyEvent {
  type: EventType;
  path?: string; // For page_view and page_exit
  action?: string; // For action events
  timestamp: number;
  timeSpent?: number; // For page_exit events
  metadata?: Record<string, unknown>;
}

// Batch payload sent to backend
export interface JourneyBatch {
  sessionId: string;
  userId?: string;
  appName?: string;
  events: JourneyEvent[];
}

// Legacy types (for backward compatibility)
export interface JourneyAction {
  page: string;
  action: string;
  time: string;
}

export interface PageVisit {
  path: string;
  timestamp: number;
  timeSpent?: number; // in milliseconds
}

export interface JourneyData {
  pages: string[];
  actions: JourneyAction[];
  pageVisits: PageVisit[];
  timestamps: Record<string, number>;
  appName?: string;
  sessionStart: number;
}

// Provider props
export interface JourneyProviderProps {
  children: ReactNode;
  appName?: string;
  devOnly?: boolean;
  // Backend API configuration
  endpoint?: string; // e.g., "/api/journey"
  apiKey?: string; // API key for authentication
  flushInterval?: number; // Flush every N milliseconds (default: 30000)
  batchSize?: number; // Flush after N events (default: 10)
  // Legacy storage options (kept for backward compatibility)
  persist?: boolean;
  session?: boolean;
  storageKey?: string;
}

export interface UseJourneyReturn {
  trackAction: (action: string, metadata?: Record<string, unknown>) => void;
  exportJourney: () => JourneyData;
  clearJourney: () => void;
  flush: () => Promise<void>; // Manual flush
}

