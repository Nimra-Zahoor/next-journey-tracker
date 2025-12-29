import type { JourneyData, PageVisit, JourneyEvent } from "./types";
import { Persistence } from "./persistence";
import { Session } from "./session";
import { Batcher } from "./batcher";

const DEFAULT_STORAGE_KEY = "user-journey-analytics";
const SESSION_ID_KEY = "user-journey-analytics-session-id";

class JourneyStore {
  private data: JourneyData = {
    pages: [],
    actions: [],
    pageVisits: [],
    timestamps: {},
    sessionStart: Date.now(),
  };

  private storageKey: string = DEFAULT_STORAGE_KEY;
  private persist: boolean = false;
  private session: boolean = false;
  private persistence?: Persistence;
  private sessionManager?: Session;
  private batcher?: Batcher;
  private currentPageStartTime: number = Date.now();
  private previousPage?: string;
  private sessionId: string;

  constructor() {
    this.sessionId = this.getOrCreateSessionId();
  }

  /**
   * Get or create a unique session ID
   */
  private getOrCreateSessionId(): string {
    if (typeof window === "undefined") {
      return `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }

    try {
      let sessionId = sessionStorage.getItem(SESSION_ID_KEY);
      if (!sessionId) {
        sessionId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        sessionStorage.setItem(SESSION_ID_KEY, sessionId);
      }
      return sessionId;
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to get/create session ID:", error);
      return `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }
  }

  initialize(
    persist: boolean,
    session: boolean,
    storageKey: string,
    endpoint?: string,
    apiKey?: string,
    flushInterval?: number,
    batchSize?: number,
    appName?: string
  ) {
    this.persist = persist;
    this.session = session;
    this.storageKey = storageKey || DEFAULT_STORAGE_KEY;

    // Initialize batcher if endpoint is provided (new architecture)
    if (endpoint) {
      this.batcher = new Batcher({
        endpoint,
        apiKey,
        flushInterval,
        batchSize,
        storageKey: this.storageKey + "-buffer",
        appName,
        sessionId: this.sessionId,
      });
    }

    // Reset managers if not enabled
    if (!persist) {
      this.persistence = undefined;
    }
    if (!session) {
      this.sessionManager = undefined;
    }

    // Initialize persistence (localStorage) - survives page refresh (legacy)
    if (persist) {
      this.persistence = new Persistence(this.storageKey);
      if (this.persistence.isAvailable()) {
        const saved = this.persistence.load();
        if (saved) {
          this.data = {
            ...this.data,
            ...saved,
            sessionStart: saved.sessionStart || Date.now(),
          };
        }
      }
    }

    // Initialize session (sessionStorage) - one journey per browser session (legacy)
    if (session) {
      this.sessionManager = new Session(this.storageKey);
      if (this.sessionManager.isAvailable()) {
        // Check if it's a new session
        if (this.sessionManager.isNewSession()) {
          // New session, start fresh
          this.data.sessionStart = Date.now();
        } else {
          // Same session, load existing data
          const saved = this.sessionManager.load();
          if (saved) {
            this.data = {
              ...this.data,
              ...saved,
              sessionStart: saved.sessionStart || Date.now(),
            };
          }
        }
      }
    }
  }

  addPage(path: string) {
    const now = Date.now();

    // Calculate time spent on previous page
    if (this.previousPage && this.data.timestamps[this.previousPage]) {
      const timeSpent = now - this.currentPageStartTime;
      const visitIndex = this.data.pageVisits.findIndex(
        (v) => v.path === this.previousPage && !v.timeSpent
      );
      if (visitIndex >= 0) {
        this.data.pageVisits[visitIndex].timeSpent = timeSpent;
      }

      // Send page_exit event (new architecture) - only on client
      if (this.batcher && typeof window !== "undefined") {
        this.batcher.addEvent({
          type: "page_exit",
          path: this.previousPage,
          timestamp: now,
          timeSpent,
        });
      }
    }

    // Add new page if not already tracked
    if (!this.data.pages.includes(path)) {
      this.data.pages.push(path);
    }

    // Record page visit
    this.data.pageVisits.push({
      path,
      timestamp: now,
    });

    // Update timestamp
    this.data.timestamps[path] = now;
    this.currentPageStartTime = now;
    this.previousPage = path;

    // Send page_view event (new architecture) - only on client
    if (this.batcher && typeof window !== "undefined") {
      this.batcher.addEvent({
        type: "page_view",
        path,
        timestamp: now,
      });
    }

    this.save();
  }

  addAction(page: string, action: string, metadata?: Record<string, unknown>) {
    // Store action with metadata (works on both server and client)
    this.data.actions.push({
      page,
      action,
      time: new Date().toISOString(),
      metadata,
    });

    // Send action event to backend (if configured) - only on client
    if (this.batcher && typeof window !== "undefined") {
      this.batcher.addEvent({
        type: "action",
        path: page,
        action,
        timestamp: Date.now(),
        metadata,
      });
    }

    this.save();
  }

  getData(): JourneyData {
    // Calculate time spent on current page
    const now = Date.now();
    const currentPath = this.previousPage || "";
    if (currentPath && this.data.timestamps[currentPath]) {
      const timeSpent = now - this.currentPageStartTime;
      const visitIndex = this.data.pageVisits.findIndex(
        (v) => v.path === currentPath && !v.timeSpent
      );
      if (visitIndex >= 0) {
        this.data.pageVisits[visitIndex].timeSpent = timeSpent;
      }
    }

    return { ...this.data };
  }

  clear() {
    this.data = {
      pages: [],
      actions: [],
      pageVisits: [],
      timestamps: {},
      sessionStart: Date.now(),
    };
    this.currentPageStartTime = Date.now();
    this.previousPage = undefined;

    // Clear persistence storage
    if (this.persistence) {
      this.persistence.clear();
    }

    // Clear session storage
    if (this.sessionManager) {
      this.sessionManager.clear();
    }
  }

  setAppName(appName?: string) {
    if (appName) {
      this.data.appName = appName;
      this.save();
    }
  }

  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * Flush events to backend (manual flush)
   */
  async flush(): Promise<void> {
    if (this.batcher) {
      await this.batcher.flush();
    }
  }

  /**
   * Update batcher configuration
   */
  updateBatcherConfig(config: {
    endpoint?: string;
    apiKey?: string;
    flushInterval?: number;
    batchSize?: number;
    appName?: string;
  }): void {
    if (this.batcher) {
      this.batcher.updateConfig(config);
    }
  }

  private save() {
    // Only save to browser storage on client-side
    if (typeof window === "undefined") {
      // On server, data is stored in memory only (this.data)
      // It will be synced to localStorage when client-side code runs
      return;
    }

    // Save to persistence (localStorage) - survives page refresh
    if (this.persistence && this.persist) {
      this.persistence.save(this.data);
    }

    // Save to session (sessionStorage) - one journey per browser session
    if (this.sessionManager && this.session) {
      this.sessionManager.save(this.data);
    }
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    if (this.batcher) {
      this.batcher.destroy();
    }
  }
}

export const journeyStore = new JourneyStore();
