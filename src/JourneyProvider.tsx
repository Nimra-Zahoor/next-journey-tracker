import { JourneyProviderClient } from "./JourneyProviderClient";
import type { JourneyProviderProps } from "./types";

/**
 * JourneyProvider - Server Component Compatible
 * 
 * This component can be used in both server components (Next.js App Router)
 * and client components. It wraps JourneyProviderClient which handles all
 * client-side tracking logic.
 * 
 * @example
 * // In app/layout.tsx (server component, no "use client" needed)
 * export default function RootLayout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         <JourneyProvider appName="My App">
 *           {children}
 *         </JourneyProvider>
 *       </body>
 *     </html>
 *   );
 * }
 */
export function JourneyProvider(props: JourneyProviderProps) {
  return <JourneyProviderClient {...props} />;
}
