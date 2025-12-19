"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { journeyStore } from "./store";
import { isDevelopmentMode } from "./utils";

export function usePagesRouter({
  devOnly = false,
  persist = false,
  session = false,
  storageKey,
  appName,
}: {
  devOnly?: boolean;
  persist?: boolean;
  session?: boolean;
  storageKey?: string;
  appName?: string;
}) {
  const router = useRouter();
  const isInitialized = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!isInitialized.current) {
      const shouldTrack = !devOnly || (devOnly && isDevelopmentMode());

      if (shouldTrack) {
        journeyStore.initialize(persist, session, storageKey || "");
        if (appName) {
          journeyStore.setAppName(appName);
        }
        isInitialized.current = true;

        // Track initial page
        const fullPath = router.asPath;
        journeyStore.addPage(fullPath);
      }
    }
  }, [devOnly, persist, session, storageKey, appName, router.asPath]);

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
}

