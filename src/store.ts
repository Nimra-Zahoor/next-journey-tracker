import type { JourneyData, PageVisit } from "./types";
import { Persistence } from "./persistence";
import { Session } from "./session";

const DEFAULT_STORAGE_KEY = "user-journey-analytics";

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
  private currentPageStartTime: number = Date.now();
  private previousPage?: string;

  initialize(persist: boolean, session: boolean, storageKey: string) {
    this.persist = persist;
    this.session = session;
    this.storageKey = storageKey || DEFAULT_STORAGE_KEY;

    // Reset managers if not enabled
    if (!persist) {
      this.persistence = undefined;
    }
    if (!session) {
      this.sessionManager = undefined;
    }

    // Initialize persistence (localStorage) - survives page refresh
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

    // Initialize session (sessionStorage) - one journey per browser session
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

    this.save();
  }

  addAction(page: string, action: string) {
    this.data.actions.push({
      page,
      action,
      time: new Date().toISOString(),
    });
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

  getSessionId(): string | undefined {
    return this.sessionManager?.getSessionId();
  }

  private save() {
    // Save to persistence (localStorage) - survives page refresh
    if (this.persistence && this.persist) {
      this.persistence.save(this.data);
    }

    // Save to session (sessionStorage) - one journey per browser session
    if (this.sessionManager && this.session) {
      this.sessionManager.save(this.data);
    }
  }
}

export const journeyStore = new JourneyStore();
