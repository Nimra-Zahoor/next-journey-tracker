# user-journey-analytics

[![npm](https://img.shields.io/npm/v/user-journey-tracker)](https://www.npmjs.com/package/user-journey-tracker)
[![license](https://img.shields.io/npm/l/user-journey-tracker)](https://github.com/Nimra-Zahoor/demo-user-journey/blob/main/LICENSE)


A **lightweight user journey tracker** for frontend applications. Track **page flows, user actions, and time spent** with optional backend integration. Works with **any backend** and **any database** — **no analytics tools, cookies, or accounts required**.

## Why user-journey-analytics?

Most analytics tools are:
- Heavy and bloated
- Paid subscriptions required
- Backend-dependent
- Overkill for dashboards, POS systems, and MVPs

This package is built for **developers, QA teams, and product managers** who want:
- **Simple setup** - One provider, zero configuration
- **Backend-agnostic** - Bring your own backend, supports backend connection
- **Full control** - Your data stays in your app
- **Debug-friendly** - Export and analyze journey data easily
- **Privacy-first** - No cookies, no external tracking
- **Lightweight** - Minimal bundle size impact

---

## Features

- **Automatic page tracking** - Works with App Router & Pages Router
- **Manual action tracking** - Track button clicks, form submissions, custom events
- **Time spent per page** - Automatic calculation of user engagement
- **Export journey data** - Get full journey as JSON for analysis
- **Backend integration** - Send events to your own API (any backend, any database)
- **Event batching** - Automatic batching for efficient data transmission
- **Reliable delivery** - Uses `sendBeacon()` for guaranteed delivery on page unload
- **Persistence** - Journey data survives page refreshes (localStorage buffer)
- **Session tracking** - One journey per browser tab/window (sessionStorage)
- **Dev-only mode** - Automatically disables in production builds
- **No cookies** - Privacy-friendly, no external tracking scripts
- **Tiny & fast** - Minimal performance impact
- **TypeScript support** - Full type definitions included

---

## Installation

```bash
npm install user-journey-analytics
```

or

```bash
yarn add user-journey-analytics
```

or

```bash
pnpm add user-journey-analytics
```

---

## Quick Start

### Step 1: Wrap Your App with JourneyProvider

> **Important**: This library works **only in Client Components**. Always use `"use client"` when using `JourneyProvider` or `useJourney()`.

#### App Router (`app/layout.tsx`)

```tsx
"use client";

import { JourneyProvider } from "user-journey-analytics";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <JourneyProvider appName="My App">
          {children}
        </JourneyProvider>
      </body>
    </html>
  );
}
```

#### Pages Router (`pages/_app.tsx`)

```tsx
import type { AppProps } from "next/app";
import { usePagesRouter } from "user-journey-analytics";

function MyApp({ Component, pageProps }: AppProps) {
  usePagesRouter({ 
    appName: "My App",
    devOnly: true,
    persist: true,
    session: true
  });

  return <Component {...pageProps} />;
}

export default MyApp;
```

### Step 2: Track Actions (Optional)

```tsx
"use client";

import { useJourney } from "user-journey-analytics";

export default function MyButton() {
  const { trackAction } = useJourney();

  return (
    <button onClick={() => trackAction("Button: Get Started Clicked")}>
      Get Started
    </button>
  );
}
```

That's it! Page navigation is automatically tracked.

---

## Backend API Integration

For production use, the package supports sending events to your own backend API. This follows the same architecture as GA, Segment, and PostHog SDKs.

### Architecture Overview

```
Browser
 ├─ in-memory store
 ├─ localStorage (temporary buffer)
 └─ sendBeacon / fetch
        ↓
Your Backend API (any language, any framework)
        ↓
Your Database (Postgres, MongoDB, MySQL, SQLite, ClickHouse, etc.)
```

**Key Principles:**
- Client buffers events and sends in batches
- Uses `navigator.sendBeacon()` for reliable delivery
- localStorage acts as safety buffer, not source of truth
- Backend is the single source of truth
- **Backend-agnostic** - Works with any backend (Node.js, Python, Go, PHP, etc.)
- **Database-agnostic** - Works with any database (SQL, NoSQL, etc.)

### Quick Setup

#### 1. Configure JourneyProvider with Backend

```tsx
<JourneyProvider
  appName="My App"
  endpoint="/api/journey"        // Your backend API endpoint
  apiKey="your-api-key"          // Optional: API key for auth
  flushInterval={30000}           // Flush every 30 seconds
  batchSize={10}                  // Flush after 10 events
>
  {children}
</JourneyProvider>
```

#### 2. Create Backend API Endpoint

Your backend should accept POST requests with this structure:

```typescript
POST /api/journey
Content-Type: application/json
Authorization: Bearer your-api-key  // Optional

{
  "sessionId": "session-1234567890-abc123",
  "userId": "optional-user-id",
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
    },
    {
      "type": "page_exit",
      "path": "/home",
      "timestamp": 1705572195000,
      "timeSpent": 4000
    }
  ]
}
```

**Response:** Return `200 OK` on success.

#### 3. Event Types

```typescript
type EventType = "page_view" | "action" | "page_exit";

interface JourneyEvent {
  type: EventType;
  path?: string;           // For page_view and page_exit
  action?: string;         // For action events
  timestamp: number;       // Unix timestamp in milliseconds
  timeSpent?: number;      // For page_exit events (milliseconds)
  metadata?: Record<string, unknown>;  // Optional custom data
}
```

### Features

#### Automatic Batching
- Events are buffered in memory
- Sent in batches (configurable `batchSize`)
- Reduces server load and improves performance

#### Smart Flushing
- **Time-based**: Flushes every N milliseconds (`flushInterval`)
- **Count-based**: Flushes after N events (`batchSize`)
- **Visibility change**: Flushes when page becomes hidden
- **Page unload**: Flushes on `beforeunload` and `pagehide`

#### Reliable Delivery
- Uses `navigator.sendBeacon()` (works on tab close, refresh, route change)
- Falls back to `fetch()` with `keepalive: true`
- Retry queue for failed batches
- Buffer cleared only after successful send (200 OK)

#### Manual Flush

```tsx
const { flush } = useJourney();

// Manually flush pending events
await flush();
```

### Backend Implementation

Your backend can be written in **any language** (Node.js, Python, Go, PHP, Ruby, etc.) and use **any database** (PostgreSQL, MongoDB, MySQL, SQLite, ClickHouse, etc.).

**All you need to do:**

1. **Accept POST requests** at your endpoint (e.g., `/api/journey`)
2. **Parse the JSON payload** with the structure shown above
3. **Store events** in your database (any schema you prefer)
4. **Return 200 OK** on success

**Example Backend Pseudocode:**

```javascript
// Any backend framework (Express, FastAPI, Gin, Laravel, etc.)
POST /api/journey

// 1. Validate API key (optional)
if (apiKey && apiKey !== process.env.API_KEY) {
  return 401 Unauthorized
}

// 2. Parse request body
const { sessionId, userId, appName, events } = request.body

// 3. Store events in your database
for (const event of events) {
  database.insert({
    sessionId,
    userId,
    appName,
    eventType: event.type,
    path: event.path,
    action: event.action,
    timestamp: event.timestamp,
    timeSpent: event.timeSpent,
    metadata: event.metadata
  })
}

// 4. Return success
return 200 OK { success: true, inserted: events.length }
```

**That's it!** The package handles all client-side batching, retries, and reliable delivery. Your backend just needs to accept and store the events.

### Security Best Practices

1. **API Key Authentication**: Always validate API keys on your backend
2. **Rate Limiting**: Implement rate limiting to prevent abuse
3. **Schema Validation**: Validate incoming event structure
4. **No PII**: Don't send personally identifiable information from client
5. **HTTPS Only**: Always use HTTPS in production

### Migration from Local Storage

The package maintains **backward compatibility**. You can:

- Use **only backend** (recommended for production)
- Use **only localStorage** (for development/testing)
- Use **both** (backend for production, localStorage for fallback)

```tsx
// Production: Backend only
<JourneyProvider
  endpoint="/api/journey"
  apiKey={process.env.NEXT_PUBLIC_API_KEY}
/>

// Development: Backend + localStorage
<JourneyProvider
  endpoint="/api/journey"
  apiKey={process.env.NEXT_PUBLIC_API_KEY}
  persist={true}  // Also save to localStorage for debugging
/>
```

---

## API Reference

### `JourneyProvider`

Provider component that automatically tracks page navigation in Next.js App Router.

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `appName` | `string` | `undefined` | Optional name for your application. Appears in exported journey data. |
| `devOnly` | `boolean` | `false` | If `true`, tracking only works when `NODE_ENV === "development"`. Automatically disables in production builds. |
| `endpoint` | `string` | `undefined` | Backend API endpoint to send events to (e.g., `/api/journey`). If provided, events are batched and sent to backend. |
| `apiKey` | `string` | `undefined` | Optional API key for backend authentication. Sent via `Authorization: Bearer` header or URL param. |
| `flushInterval` | `number` | `30000` | Time in milliseconds between automatic flushes (default: 30 seconds). |
| `batchSize` | `number` | `10` | Number of events to buffer before auto-flushing (default: 10). |
| `persist` | `boolean` | `false` | If `true`, saves journey data to `localStorage`. Data survives page refreshes and browser restarts. (Legacy option) |
| `session` | `boolean` | `false` | If `true`, uses `sessionStorage` for one journey per browser tab/window. Data clears when tab is closed. (Legacy option) |
| `storageKey` | `string` | `"user-journey-analytics"` | Custom key for localStorage/sessionStorage. Use this if you need multiple separate trackers. |

#### Example

```tsx
<JourneyProvider
  appName="My E-commerce App"
  devOnly={true}
  persist={true}
  session={true}
  storageKey="my-custom-key"
>
  {children}
</JourneyProvider>
```

> **Note**: If both `persist` and `session` are enabled, `sessionStorage` takes precedence.

---

### `useJourney(devOnly?: boolean)`

Hook that provides functions to track actions and manage journey data.

#### Returns

An object with the following methods:

- **`trackAction(action: string, metadata?: Record<string, unknown>): void`** - Track a user action with optional metadata
- **`exportJourney(): JourneyData`** - Export full journey data as JSON for analysis
- **`clearJourney(): void`** - Reset all journey data
- **`flush(): Promise<void>`** - Manually flush pending events to backend

#### Parameters

- `devOnly` (optional): If `true`, only tracks when `NODE_ENV === "development"`

#### Example

```tsx
"use client";

import { useJourney } from "user-journey-analytics";

export default function MyComponent() {
  const { trackAction, exportJourney, clearJourney, flush } = useJourney();

  const handleClick = () => {
    trackAction("Button: Submit Form Clicked");
  };

  const handleExport = () => {
    const data = exportJourney();
    console.log(data);
    // Export to file, send to server, etc.
  };

  const handleFlush = async () => {
    await flush(); // Manually send pending events to backend
  };

  return (
    <div>
      <button onClick={handleClick}>Submit</button>
      <button onClick={handleExport}>Export Journey</button>
      <button onClick={clearJourney}>Clear Data</button>
      <button onClick={handleFlush}>Flush Events</button>
    </div>
  );
}
```

---

### `usePagesRouter(options)`

Hook for Pages Router integration (alternative to `JourneyProvider`).

#### Options

Same as `JourneyProvider` props:

- `appName?: string`
- `devOnly?: boolean`
- `endpoint?: string` - Backend API endpoint
- `apiKey?: string` - API key for authentication
- `flushInterval?: number` - Flush interval in milliseconds
- `batchSize?: number` - Batch size for events
- `persist?: boolean` - Legacy: Save to localStorage
- `session?: boolean` - Legacy: Use sessionStorage
- `storageKey?: string` - Custom storage key

#### Example

```tsx
import { usePagesRouter } from "user-journey-analytics";

function MyApp({ Component, pageProps }) {
  usePagesRouter({ 
    appName: "My App",
    devOnly: true,
    persist: true,
    session: true,
    // Optional: Backend integration
    endpoint: "/api/journey",
    apiKey: "your-api-key",
    flushInterval: 30000,
    batchSize: 10
  });

  return <Component {...pageProps} />;
}
```

---

## JourneyData Type

The `exportJourney()` function returns a `JourneyData` object with the following structure:

```typescript
interface JourneyData {
  appName?: string;                    // App name if provided
  sessionStart: number;                 // Timestamp when session started
  pages: string[];                      // Array of visited page paths
  actions: JourneyAction[];             // Array of tracked actions
  pageVisits: PageVisit[];              // Array of page visits with timing
  timestamps: Record<string, number>;   // Object mapping pages to timestamps
}

interface JourneyAction {
  page: string;                         // Page where action occurred
  action: string;                       // Action description
  time: string;                         // ISO timestamp
}

interface PageVisit {
  path: string;                         // Page path
  timestamp: number;                    // Visit timestamp
  timeSpent?: number;                   // Time spent in milliseconds
}
```

#### Example Output

```json
{
  "appName": "My App",
  "sessionStart": 1705572191000,
  "pages": ["/", "/about", "/products", "/checkout"],
  "actions": [
    {
      "page": "/products",
      "action": "Button: Add to Cart Clicked",
      "time": "2025-01-18T10:23:11.000Z"
    },
    {
      "page": "/checkout",
      "action": "Form: Payment Submitted",
      "time": "2025-01-18T10:25:30.000Z"
    }
  ],
  "pageVisits": [
    {
      "path": "/",
      "timestamp": 1705572191000,
      "timeSpent": 2500
    },
    {
      "path": "/about",
      "timestamp": 1705572193500,
      "timeSpent": 12000
    },
    {
      "path": "/products",
      "timestamp": 1705572205500,
      "timeSpent": 45000
    },
    {
      "path": "/checkout",
      "timestamp": 1705572250500
    }
  ],
  "timestamps": {
    "/": 1705572191000,
    "/about": 1705572193500,
    "/products": 1705572205500,
    "/checkout": 1705572250500
  }
}
```

---

## Usage Examples

### Track Button Clicks

```tsx
"use client";

import { useJourney } from "user-journey-analytics";

export default function ProductCard() {
  const { trackAction } = useJourney();

  return (
    <button
      onClick={() => trackAction("Product: Add to Cart - Product A")}
    >
      Add to Cart
    </button>
  );
}
```

### Track Form Interactions

```tsx
"use client";

import { useState } from "react";
import { useJourney } from "user-journey-analytics";

export default function ContactForm() {
  const { trackAction } = useJourney();
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    trackAction("Form: Contact Submitted");
    // Submit form...
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          trackAction("Form: Email Field Focused");
        }}
      />
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Track Actions with Metadata

```tsx
"use client";

import { useJourney } from "user-journey-analytics";

export default function ProductCard({ productId, productName }) {
  const { trackAction } = useJourney();

  const handleAddToCart = () => {
    trackAction("Product: Add to Cart", {
      productId,
      productName,
      price: 29.99,
      category: "electronics"
    });
  };

  return (
    <button onClick={handleAddToCart}>
      Add to Cart
    </button>
  );
}
```

### Export Journey Data

```tsx
"use client";

import { useJourney } from "user-journey-analytics";

export default function ExportButton() {
  const { exportJourney } = useJourney();

  const handleExport = () => {
    const data = exportJourney();
    
    // Option 1: Download as JSON file
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `journey-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    // Option 2: Send to server
    // fetch('/api/journey', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(data)
    // });

    // Option 3: Convert to CSV/PDF (use libraries like jspdf, papaparse)
  };

  return <button onClick={handleExport}>Export Journey</button>;
}
```

### Export to CSV

You can convert the exported journey data to CSV format and download it as a `.csv` file for analysis in spreadsheet applications.

### Manual Flush to Backend

```tsx
"use client";

import { useJourney } from "user-journey-analytics";

export default function FlushButton() {
  const { flush } = useJourney();

  const handleFlush = async () => {
    try {
      await flush();
      console.log("Events flushed successfully");
    } catch (error) {
      console.error("Failed to flush events:", error);
    }
  };

  return <button onClick={handleFlush}>Flush Events</button>;
}
```

### Clear Journey Data

```tsx
"use client";

import { useJourney } from "user-journey-analytics";

export default function ClearButton() {
  const { clearJourney } = useJourney();

  const handleClear = () => {
    if (confirm("Are you sure you want to clear all journey data?")) {
      clearJourney();
      console.log("Journey data cleared");
    }
  };

  return <button onClick={handleClear}>Clear Journey</button>;
}
```

---

## Configuration Options

### Dev-Only Mode

Automatically disable tracking in production:

```tsx
<JourneyProvider devOnly={true}>
  {children}
</JourneyProvider>
```

When `devOnly={true}`, tracking only works when `NODE_ENV === "development"`. Perfect for development and QA environments.

### Persistence (localStorage)

Save journey data across page refreshes:

```tsx
<JourneyProvider persist={true}>
  {children}
</JourneyProvider>
```

Journey data is saved to `localStorage` and automatically restored when the page reloads.

### Session Tracking (sessionStorage)

Track one journey per browser session:

```tsx
<JourneyProvider session={true}>
  {children}
</JourneyProvider>
```

Journey data survives page refreshes but is automatically cleared when the browser tab/window is closed.

### Custom Storage Key

Use a custom key for multiple trackers:

```tsx
<JourneyProvider storageKey="my-custom-tracker-key">
  {children}
</JourneyProvider>
```

---

## Use Cases

- **POS Systems** - Track cashier workflows and identify bottlenecks
- **Admin Dashboards** - Monitor admin user journeys and feature usage
- **QA Testing** - Reproduce bugs with complete user journey data
- **User Flow Debugging** - Understand how users navigate your app
- **MVP Analytics** - Get insights without third-party analytics tools
- **Internal Tools** - Track usage of internal applications
- **A/B Testing** - Compare user journeys across different variants

---

## Important Notes

1. **Client Components Only**: Both `JourneyProvider` and `useJourney()` require client-side execution. Always use `"use client"` directive.

2. **Backend Integration (Optional)**: You can optionally configure an `endpoint` to send events to your backend. If no endpoint is provided, all data stays in the browser and you control when and how to export it.

3. **Flexible Usage**: Works great for development, QA, internal tools, and production applications. With backend integration, it's production-ready for any scale.

4. **Storage Limitations**: 
   - `localStorage` has ~5-10MB limit
   - `sessionStorage` has ~5-10MB limit
   - Large journeys may hit storage limits

5. **Browser Support**: Requires browsers that support:
   - `localStorage` / `sessionStorage`
   - ES6+ features
   - Modern JavaScript APIs

---

## Troubleshooting

### Tracking not working?

1. **Check if component is client-side**: Ensure `"use client"` is at the top of your file
2. **Verify JourneyProvider is set up**: Make sure it wraps your app in `layout.tsx`
3. **Check devOnly mode**: If `devOnly={true}`, ensure `NODE_ENV === "development"`
4. **Browser console**: Check for any warnings or errors

### Data not persisting?

1. **Check persist prop**: Ensure `persist={true}` is set
2. **Check browser storage**: Verify localStorage is available and not disabled
3. **Storage quota**: Check if storage quota is exceeded

### TypeScript errors?

1. **Install types**: Types are included, no additional `@types` package needed
2. **Check imports**: Ensure you're importing from `"user-journey-analytics"`

---

## Package Information

- **Package Name**: `user-journey-analytics`
- **Version**: `1.0.3`
- **License**: MIT
- **Node Version**: >=16.0.0
- **Peer Dependencies**: 
  - `next`: >=13.0.0
  - `react`: >=18.0.0



## License

MIT © 2025 Nimra Zahoor

---

## Demo

- **GitHub**: [https://github.com/Nimra-Zahoor/demo-user-journey](https://github.com/Nimra-Zahoor/demo-user-journey)

---

## Support

If you have questions or need help, please:
- Open an issue on [GitHub](https://github.com/Nimra-Zahoor/demo-user-journey/issues)
- Check existing issues and discussions

---

**Made with ❤️ for the Frontend Analytics community**
