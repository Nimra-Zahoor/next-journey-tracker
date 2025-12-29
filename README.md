# user-journey-analytics

A lightweight user journey tracker for React.js and Next.js applications. Track page flows, user actions, and time spent with optional backend integration. Works with any backend and any database - no analytics tools, cookies, or accounts required.

## Features

- **Automatic page tracking** - Works with App Router & Pages Router
- **Manual action tracking** - Track button clicks, form submissions, custom events
- **Time spent per page** - Automatic calculation of user engagement
- **Metadata support** - Attach custom metadata to actions
- **Export journey data** - Get full journey as JSON for analysis
- **Persistence** - Journey data survives page refreshes (localStorage)
- **Server & client components** - Works everywhere
- **Optional backend** - Send events to your own API
- **TypeScript support** - Full type definitions included

## Installation

```bash
npm install user-journey-analytics
```

## Quick Start

### 1. Wrap Your App with JourneyProvider

```tsx
// app/layout.tsx (App Router)
import { JourneyProvider } from "user-journey-analytics";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <JourneyProvider appName="My App">
          {children}
        </JourneyProvider>
      </body>
    </html>
  );
}
```

```tsx
// pages/_app.tsx (Pages Router)
import { usePagesRouter } from "user-journey-analytics";

export default function MyApp({ Component, pageProps }) {
  usePagesRouter({ appName: "My App" });
  return <Component {...pageProps} />;
}
```

### 2. Track Actions

```tsx
import { trackAction } from "user-journey-analytics";

export default function MyButton() {
  return (
    <button onClick={() => trackAction("Button: Get Started Clicked")}>
      Get Started
    </button>
  );
}
```

That's it! Page navigation is automatically tracked.

## Usage

### Track Actions with Metadata

```tsx
import { trackAction } from "user-journey-analytics";

trackAction("Product: Add to Cart", {
  productId: "123",
  price: 29.99,
  category: "electronics"
});
```

### Export Journey Data

```tsx
import { exportJourney } from "user-journey-analytics";

const data = exportJourney();
console.log(data.pages);     // Array of visited pages
console.log(data.actions);   // Array of tracked actions
console.log(data.pageVisits); // Array of page visits with timing
```

### Clear Journey Data

```tsx
import { clearJourney } from "user-journey-analytics";

clearJourney();
```

### Manual Flush (if backend configured)

```tsx
import { flush } from "user-journey-analytics";

await flush();
```

## API Reference

### `JourneyProvider`

Provider component that automatically tracks page navigation.

**Props:**
- `appName?: string` - Optional app name
- `devOnly?: boolean` - Only track in development (default: `false`)
- `persist?: boolean` - Save to localStorage (default: `true`)
- `session?: boolean` - Use sessionStorage (default: `false`)
- `storageKey?: string` - Custom storage key
- `endpoint?: string` - Backend API endpoint
- `apiKey?: string` - API key for authentication
- `flushInterval?: number` - Flush interval in ms (default: `30000`)
- `batchSize?: number` - Batch size (default: `10`)

### Direct Function Exports

All functions work in both server and client components.

#### `trackAction(action: string, metadata?: Record<string, unknown>, devOnly?: boolean): void`

Track a user action with optional metadata.

#### `exportJourney(devOnly?: boolean): JourneyData`

Export full journey data as JSON. Returns:
- `pages: string[]` - Array of visited page paths
- `actions: JourneyAction[]` - Array of tracked actions (includes metadata)
- `pageVisits: PageVisit[]` - Array of page visits with timing
- `timestamps: Record<string, number>` - Object mapping pages to timestamps
- `sessionStart: number` - Session start timestamp
- `appName?: string` - App name if provided

#### `clearJourney(devOnly?: boolean): void`

Reset all journey data.

#### `flush(devOnly?: boolean): Promise<void>`

Manually flush pending events to backend (if endpoint is configured).

## Backend Integration (Optional)

```tsx
<JourneyProvider
  appName="My App"
  endpoint="/api/journey"
  apiKey="your-api-key"
  flushInterval={30000}
  batchSize={10}
>
  {children}
</JourneyProvider>
```

Your backend should accept POST requests with this structure:

```json
{
  "sessionId": "session-1234567890-abc123",
  "appName": "My App",
  "events": [
    {
      "type": "page_view",
      "path": "/home",
      "timestamp": 1705572191000
    },
    {
      "type": "action",
      "path": "/home",
      "action": "Button: Get Started Clicked",
      "timestamp": 1705572192000,
      "metadata": { "buttonId": "get-started" }
    }
  ]
}
```

## TypeScript

Full TypeScript support with exported types:

```tsx
import type { JourneyData, JourneyAction, PageVisit } from "user-journey-analytics";
```

## License

MIT © 2025 Nimra Zahoor
