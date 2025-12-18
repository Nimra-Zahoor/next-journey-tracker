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

import { ReactNode } from "react";

export interface JourneyProviderProps {
  children: ReactNode;
  appName?: string;
  devOnly?: boolean;
  persist?: boolean;
  session?: boolean;
  storageKey?: string;
}

export interface UseJourneyReturn {
  trackAction: (action: string) => void;
  exportJourney: () => JourneyData;
  clearJourney: () => void;
}

