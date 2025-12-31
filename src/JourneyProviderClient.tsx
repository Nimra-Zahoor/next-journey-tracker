import { Component } from "react";
import { journeyStore } from "./store";
import type { JourneyProviderProps } from "./types";
import { isDevelopmentMode } from "./utils";

// Module-level singleton for history interception
let historyInterceptionSetup = false;
let originalPushState: typeof history.pushState | null = null;
let originalReplaceState: typeof history.replaceState | null = null;
let activeProviders = 0;

/**
 * Hook-free JourneyProviderClient for React
 * 
 * Automatically tracks page navigation using browser History API.
 * Supports both auto-detection (via popstate and pushState interception) 
 * and manual tracking via trackPage() function.
 * 
 * @example
 * import { JourneyProvider } from "user-journey-analytics";
 * 
 * function App() {
 *   return (
 *     <JourneyProvider appName="My App">
 *       {children}
 *     </JourneyProvider>
 *   );
 * }
 */
export class JourneyProviderClient extends Component<JourneyProviderProps> {
  private popStateHandler?: () => void;
  private isInitialized = false;

  componentDidMount() {
    if (typeof window === "undefined") return;

    const { appName, devOnly, persist, session, storageKey, endpoint, apiKey, flushInterval, batchSize } = this.props;
    const shouldTrack = !devOnly || (devOnly && isDevelopmentMode());

    if (!shouldTrack) return;

    // Initialize store
    journeyStore.initialize(
      persist ?? true,
      session ?? false,
      storageKey || "",
      endpoint,
      apiKey,
      flushInterval,
      batchSize,
      appName
    );

    // Track initial page
    const initialPath = window.location.pathname + (window.location.search || "");
    journeyStore.addPage(initialPath);

    // Set up auto page tracking via browser History API
    this.setupAutoTracking();

    this.isInitialized = true;
  }

  componentDidUpdate(prevProps: JourneyProviderProps) {
    if (typeof window === "undefined" || !this.isInitialized) return;

    const { devOnly, endpoint, apiKey, flushInterval, batchSize, appName } = this.props;
    const shouldTrack = !devOnly || (devOnly && isDevelopmentMode());
    
    if (!shouldTrack) return;

    // Update batcher config if props change
    journeyStore.updateBatcherConfig({
      endpoint,
      apiKey,
      flushInterval,
      batchSize,
      appName,
    });
  }

  componentWillUnmount() {
    this.cleanupAutoTracking();
    
    activeProviders--;
    
    // Only destroy store and restore history if this is the last provider
    if (this.isInitialized && activeProviders === 0) {
      journeyStore.destroy();
      this.restoreHistoryInterception();
    }
  }

  private setupAutoTracking() {
    if (typeof window === "undefined") return;

    const { devOnly } = this.props;

    // Track popstate events (browser back/forward navigation)
    this.popStateHandler = () => {
      if (typeof window === "undefined") return;
      const shouldTrackNow = !devOnly || (devOnly && isDevelopmentMode());
      if (!shouldTrackNow) return;

      const path = window.location.pathname + (window.location.search || "");
      journeyStore.addPage(path);
    };

    window.addEventListener("popstate", this.popStateHandler);

    // Set up history interception (singleton pattern - only once)
    if (!historyInterceptionSetup) {
      originalPushState = history.pushState;
      originalReplaceState = history.replaceState;

      history.pushState = function (...args) {
        originalPushState!.apply(history, args);
        if (typeof window !== "undefined") {
          const path = window.location.pathname + (window.location.search || "");
          journeyStore.addPage(path);
        }
      };

      history.replaceState = function (...args) {
        originalReplaceState!.apply(history, args);
        if (typeof window !== "undefined") {
          const path = window.location.pathname + (window.location.search || "");
          journeyStore.addPage(path);
        }
      };

      historyInterceptionSetup = true;
    }

    activeProviders++;
  }

  private cleanupAutoTracking() {
    if (typeof window === "undefined") return;

    if (this.popStateHandler) {
      window.removeEventListener("popstate", this.popStateHandler);
    }
  }

  private restoreHistoryInterception() {
    if (typeof window === "undefined" || !historyInterceptionSetup) return;

    if (originalPushState) {
      history.pushState = originalPushState;
    }

    if (originalReplaceState) {
      history.replaceState = originalReplaceState;
    }

    historyInterceptionSetup = false;
    originalPushState = null;
    originalReplaceState = null;
  }

  render() {
    return <>{this.props.children}</>;
  }
}

