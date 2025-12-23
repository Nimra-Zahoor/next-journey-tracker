"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { journeyStore } from "./store";
import { isDevelopmentMode } from "./utils";

export interface UsePagesRouterOptions {
  devOnly?: boolean;
  persist?: boolean;
  session?: boolean;
  storageKey?: string;
  appName?: string;
  // Backend API configuration
  endpoint?: string;
  apiKey?: string;
  flushInterval?: number;
  batchSize?: number;
}

export function usePagesRouter({
  devOnly = false,
  persist = false,
  session = false,
  storageKey,
  appName,
  endpoint,
  apiKey,
  flushInterval,
  batchSize,
}: UsePagesRouterOptions) {
  const router = useRouter();
  const isInitialized = useRef(false);

  // Initialize store on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!isInitialized.current) {
      const shouldTrack = !devOnly || (devOnly && isDevelopmentMode());

      if (shouldTrack) {
        journeyStore.initialize(
          persist,
          session,
          storageKey || "",
          endpoint,
          apiKey,
          flushInterval,
          batchSize,
          appName
        );
        isInitialized.current = true;

        // Track initial page
        const fullPath = router.asPath;
        journeyStore.addPage(fullPath);
      }
    }
  }, [
    devOnly,
    persist,
    session,
    storageKey,
    appName,
    endpoint,
    apiKey,
    flushInterval,
    batchSize,
    router.asPath,
  ]);

  // Update batcher config if props change
  useEffect(() => {
    if (typeof window === "undefined" || !isInitialized.current) return;

    const shouldTrack = !devOnly || (devOnly && isDevelopmentMode());
    if (!shouldTrack) return;

    journeyStore.updateBatcherConfig({
      endpoint,
      apiKey,
      flushInterval,
      batchSize,
      appName,
    });
  }, [endpoint, apiKey, flushInterval, batchSize, appName, devOnly]);

  // Track route changes
  useEffect(() => {
    if (typeof window === "undefined") return;

    const shouldTrack = !devOnly || (devOnly && isDevelopmentMode());
    if (!shouldTrack || !isInitialized.current) return;

    const handleRouteChange = (url: string) => {
      journeyStore.addPage(url);
    };

    router.events.on("routeChangeComplete", handleRouteChange);

    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router, devOnly]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isInitialized.current) {
        journeyStore.destroy();
      }
    };
  }, []);
}

