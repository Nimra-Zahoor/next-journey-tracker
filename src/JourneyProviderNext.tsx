"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { journeyStore } from "./store";
import type { JourneyProviderProps } from "./types";
import { isDevelopmentMode } from "./utils";

/**
 * JourneyProviderNext - Next.js App Router Support
 * 
 * This provider uses Next.js hooks internally for App Router compatibility.
 * For React-only apps (no Next.js), use JourneyProvider instead.
 * 
 * @example
 * // app/layout.tsx (Next.js App Router)
 * import { JourneyProviderNext } from "user-journey-analytics";
 * 
 * export default function RootLayout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         <JourneyProviderNext appName="My App">
 *           {children}
 *         </JourneyProviderNext>
 *       </body>
 *     </html>
 *   );
 * }
 */
export function JourneyProviderNext({
  children,
  appName,
  devOnly = false,
  // New backend API options
  endpoint,
  apiKey,
  flushInterval,
  batchSize,
  // Legacy storage options (backward compatibility)
  persist = true,
  session = false,
  storageKey,
}: JourneyProviderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isInitialized = useRef(false);

  // Initialize store on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!isInitialized.current) {
      // Check if tracking should be enabled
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
      }
    }
  }, [
    appName,
    devOnly,
    persist,
    session,
    storageKey,
    endpoint,
    apiKey,
    flushInterval,
    batchSize,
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

  // Track page changes (App Router)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const shouldTrack = !devOnly || (devOnly && isDevelopmentMode());
    if (!shouldTrack || !isInitialized.current) return;

    const fullPath = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");
    journeyStore.addPage(fullPath);
  }, [pathname, searchParams, devOnly]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isInitialized.current) {
        journeyStore.destroy();
      }
    };
  }, []);

  return <>{children}</>;
}

