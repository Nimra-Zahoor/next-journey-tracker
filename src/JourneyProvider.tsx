import { JourneyProviderClient } from "./JourneyProviderClient";
import type { JourneyProviderProps } from "./types";

/**
 * JourneyProvider - Hook-free React Provider
 * 
 * Main provider component for React applications. Automatically tracks page
 * navigation using browser History API. No hooks required!
 * 
 * @example
 * // App.tsx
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
export function JourneyProvider(props: JourneyProviderProps) {
  return <JourneyProviderClient {...props} />;
}
