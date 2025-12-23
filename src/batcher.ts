import type { JourneyEvent, JourneyBatch } from "./types";

const DEFAULT_STORAGE_KEY = "user-journey-analytics-buffer";
const DEFAULT_FLUSH_INTERVAL = 30000; // 30 seconds
const DEFAULT_BATCH_SIZE = 10;

interface BatcherConfig {
  endpoint?: string;
  apiKey?: string;
  flushInterval?: number;
  batchSize?: number;
  storageKey?: string;
  appName?: string;
  sessionId: string;
  userId?: string;
}

/**
 * Batcher handles event buffering, batching, and sending to backend
 * Uses navigator.sendBeacon() for reliable delivery
 */
export class Batcher {
  private events: JourneyEvent[] = [];
  private config: Required<Pick<BatcherConfig, "flushInterval" | "batchSize" | "storageKey">> & {
    endpoint?: string;
    apiKey?: string;
    appName?: string;
    sessionId: string;
    userId?: string;
  };
  private flushTimer?: ReturnType<typeof setInterval>;
  private isFlushing = false;
  private retryQueue: JourneyBatch[] = [];

  constructor(config: BatcherConfig) {
    this.config = {
      flushInterval: config.flushInterval ?? DEFAULT_FLUSH_INTERVAL,
      batchSize: config.batchSize ?? DEFAULT_BATCH_SIZE,
      storageKey: config.storageKey ?? DEFAULT_STORAGE_KEY,
      endpoint: config.endpoint,
      apiKey: config.apiKey,
      appName: config.appName,
      sessionId: config.sessionId,
      userId: config.userId,
    };

    // Load buffered events from localStorage on init
    this.loadFromStorage();

    // Set up automatic flushing
    if (this.config.endpoint) {
      this.startAutoFlush();
    }

    // Flush on visibility change (page hide/unload)
    if (typeof window !== "undefined") {
      document.addEventListener("visibilitychange", this.handleVisibilityChange);
      window.addEventListener("beforeunload", this.handleBeforeUnload);
      window.addEventListener("pagehide", this.handlePageHide);
    }
  }

  /**
   * Add an event to the buffer
   */
  addEvent(event: JourneyEvent): void {
    this.events.push(event);
    this.saveToStorage();

    // Auto-flush if batch size reached
    if (this.config.endpoint && this.events.length >= this.config.batchSize) {
      this.flush().catch((error) => {
        console.warn("[user-journey-analytics] Auto-flush failed:", error);
      });
    }
  }

  /**
   * Flush events to backend
   */
  async flush(): Promise<void> {
    if (!this.config.endpoint) {
      return; // No endpoint configured, just buffer locally
    }

    if (this.isFlushing || this.events.length === 0) {
      return;
    }

    this.isFlushing = true;

    try {
      // Get events to send
      const eventsToSend = [...this.events];
      const batch: JourneyBatch = {
        sessionId: this.config.sessionId,
        userId: this.config.userId,
        appName: this.config.appName,
        events: eventsToSend,
      };

      // Try to send using sendBeacon first (most reliable)
      const sent = await this.sendWithBeacon(batch);

      if (sent) {
        // Success: remove sent events from buffer
        this.events = [];
        this.clearStorage();
        this.isFlushing = false;

        // Process retry queue
        await this.processRetryQueue();
      } else {
        // Fallback to fetch
        const success = await this.sendWithFetch(batch);

        if (success) {
          this.events = [];
          this.clearStorage();
          this.isFlushing = false;
          await this.processRetryQueue();
        } else {
          // Failed: keep events in buffer and add to retry queue
          this.retryQueue.push(batch);
          this.isFlushing = false;
        }
      }
    } catch (error) {
      console.warn("[user-journey-analytics] Flush error:", error);
      this.isFlushing = false;
    }
  }

  /**
   * Send batch using navigator.sendBeacon (most reliable)
   */
  private async sendWithBeacon(batch: JourneyBatch): Promise<boolean> {
    if (typeof navigator === "undefined" || !navigator.sendBeacon) {
      return false;
    }

    try {
      const url = this.config.endpoint!;
      const payload = JSON.stringify(batch);
      const blob = new Blob([payload], { type: "application/json" });

      // Add API key to headers if provided (via URL params for beacon)
      let finalUrl = url;
      if (this.config.apiKey) {
        const separator = url.includes("?") ? "&" : "?";
        finalUrl = `${url}${separator}apiKey=${encodeURIComponent(this.config.apiKey)}`;
      }

      const sent = navigator.sendBeacon(finalUrl, blob);
      return sent;
    } catch (error) {
      console.warn("[user-journey-analytics] sendBeacon error:", error);
      return false;
    }
  }

  /**
   * Send batch using fetch (fallback)
   */
  private async sendWithFetch(batch: JourneyBatch): Promise<boolean> {
    if (typeof fetch === "undefined") {
      return false;
    }

    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };

      if (this.config.apiKey) {
        headers["Authorization"] = `Bearer ${this.config.apiKey}`;
        // Also support API key in header
        headers["X-API-Key"] = this.config.apiKey;
      }

      const response = await fetch(this.config.endpoint!, {
        method: "POST",
        headers,
        body: JSON.stringify(batch),
        keepalive: true, // Important for reliability
      });

      return response.ok;
    } catch (error) {
      console.warn("[user-journey-analytics] fetch error:", error);
      return false;
    }
  }

  /**
   * Process retry queue
   */
  private async processRetryQueue(): Promise<void> {
    if (this.retryQueue.length === 0) return;

    const batch = this.retryQueue.shift();
    if (!batch) return;

    const sent = await this.sendWithBeacon(batch);
    if (!sent) {
      const success = await this.sendWithFetch(batch);
      if (!success) {
        // Still failed, put back in queue
        this.retryQueue.unshift(batch);
      }
    }

    // Process next in queue if any
    if (this.retryQueue.length > 0) {
      await this.processRetryQueue();
    }
  }

  /**
   * Start automatic flushing at intervals
   */
  private startAutoFlush(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }

    this.flushTimer = setInterval(() => {
      if (this.events.length > 0) {
        this.flush().catch((error) => {
          console.warn("[user-journey-analytics] Auto-flush error:", error);
        });
      }
    }, this.config.flushInterval);
  }

  /**
   * Handle visibility change (flush when page becomes hidden)
   */
  private handleVisibilityChange = (): void => {
    if (document.visibilityState === "hidden" && this.events.length > 0) {
      this.flush().catch(() => {
        // Silent fail on visibility change
      });
    }
  };

  /**
   * Handle beforeunload (flush before page unloads)
   */
  private handleBeforeUnload = (): void => {
    if (this.events.length > 0) {
      // Use sendBeacon synchronously (most reliable for unload)
      const batch: JourneyBatch = {
        sessionId: this.config.sessionId,
        userId: this.config.userId,
        appName: this.config.appName,
        events: [...this.events],
      };
      this.sendWithBeacon(batch);
    }
  };

  /**
   * Handle pagehide (flush when page is hidden)
   */
  private handlePageHide = (): void => {
    if (this.events.length > 0) {
      const batch: JourneyBatch = {
        sessionId: this.config.sessionId,
        userId: this.config.userId,
        appName: this.config.appName,
        events: [...this.events],
      };
      this.sendWithBeacon(batch);
    }
  };

  /**
   * Save events to localStorage as buffer
   */
  private saveToStorage(): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(this.config.storageKey, JSON.stringify(this.events));
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to save to localStorage:", error);
    }
  }

  /**
   * Load events from localStorage buffer
   */
  private loadFromStorage(): void {
    if (typeof window === "undefined") return;

    try {
      const saved = localStorage.getItem(this.config.storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as JourneyEvent[];
        if (Array.isArray(parsed)) {
          this.events = parsed;
        }
      }
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to load from localStorage:", error);
    }
  }

  /**
   * Clear localStorage buffer (only after successful send)
   */
  private clearStorage(): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.removeItem(this.config.storageKey);
    } catch (error) {
      console.warn("[user-journey-analytics] Failed to clear localStorage:", error);
    }
  }

  /**
   * Get current buffered events count
   */
  getBufferedCount(): number {
    return this.events.length;
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<BatcherConfig>): void {
    if (config.endpoint !== undefined) {
      this.config.endpoint = config.endpoint;
      if (config.endpoint) {
        this.startAutoFlush();
      } else if (this.flushTimer) {
        clearInterval(this.flushTimer);
      }
    }
    if (config.apiKey !== undefined) {
      this.config.apiKey = config.apiKey;
    }
    if (config.appName !== undefined) {
      this.config.appName = config.appName;
    }
    if (config.flushInterval !== undefined) {
      this.config.flushInterval = config.flushInterval;
      this.startAutoFlush();
    }
    if (config.batchSize !== undefined) {
      this.config.batchSize = config.batchSize;
    }
  }

  /**
   * Cleanup
   */
  destroy(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    if (typeof window !== "undefined") {
      document.removeEventListener("visibilitychange", this.handleVisibilityChange);
      window.removeEventListener("beforeunload", this.handleBeforeUnload);
      window.removeEventListener("pagehide", this.handlePageHide);
    }
  }
}

