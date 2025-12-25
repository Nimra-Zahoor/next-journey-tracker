# user-journey-analytics

[![npm](https://img.shields.io/npm/v/user-journey-analytics)](https://www.npmjs.com/package/user-journey-analytics)
[![license](https://img.shields.io/npm/l/user-journey-analytics)](https://github.com/Nimra-Zahoor/demo-user-journey/blob/main/LICENSE)

A **lightweight user journey tracker** for frontend applications. tracks **page flows, user actions, and time spent** with full analytics calculation. Optionally send data to your backend - **no analytics tools, cookies, or accounts required**.

## What It Does

This package calculates and tracks:

- **Page Navigation** - Every route change is tracked
- **User Actions** - Track button clicks, form submissions, and custom events
- **Time Spent** -  Calculation of time spent on each page
- **Session Data** - Complete journey data with timestamps and metadata
- **Export Analytics** - Export full journey data as JSON for analysis

All analytics are calculated and stored in the browser. Backend integration is **completely optional** — you can use it purely for client-side analytics or optionally send data to your own backend.

---

## Why user-journey-analytics?

Most analytics tools are:
- Heavy and bloated
- Paid subscriptions required
- Backend-dependent
- Overkill for dashboards, POS systems, and MVPs

This package is built for **developers, QA teams, and product managers** who want:
- **Simple setup** - One provider, zero configuration
- **Full control** - Your data stays in your app
- **Debug-friendly** - Export and analyze journey data easily
- **Privacy-first** - No cookies, no external tracking
- **Lightweight** - Minimal bundle size impact
- **Optional backend** - Use client-side only or send to your backend

---

## Features

### Core Analytics Features

- **Automatic page tracking** - Works with App Router & Pages Router
- **Manual action tracking** - Track button clicks, form submissions, custom events
- **Time spent per page** - Automatic calculation of user engagement
- **Export journey data** - Get full journey as JSON for analysis
- **Session tracking** - One journey per browser tab/window
- **Persistence** - Journey data survives page refreshes (localStorage)
- **Dev-only mode** - Automatically disables in production builds
- **No cookies** - Privacy-friendly, no external tracking scripts
- **TypeScript support** - Full type definitions included

### Optional Backend Integration

- **Backend integration** - Send events to your own API (any backend, any database)
- **Event batching** - Automatic batching for efficient data transmission
- **Reliable delivery** - Uses `sendBeacon()` for guaranteed delivery on page unload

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


#### App Router (`app/layout.tsx`) - Server Component

```tsx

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

> **Note**: If you're using Next.js App Router, you can use `JourneyProvider` directly in your server component `layout.tsx` without the `"use client"` directive. The provider automatically handles client-side tracking internally.

#### Pages Router (`pages/_app.tsx`)

```tsx
import type { AppProps } from "next/app";
import { usePagesRouter } from "user-journey-analytics";

function MyApp({ Component, pageProps }: AppProps) {
  usePagesRouter({ 
    appName: "My App",
    devOnly: true,
    session: true  // persist defaults to true, no need to specify
  });

  return <Component {...pageProps} />;
}

export default MyApp;
```

### Step 2: Track Actions (Optional)

Use **direct exports** to track actions anywhere - in server components, client components, API routes, and more!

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

That's it! Page navigation is automatically tracked and analytics are calculated.

---

## Usage Examples

### Track Button Clicks

```tsx
// Works in server components, client components, API routes - anywhere!
import { trackAction } from "user-journey-analytics";

export default function ProductCard() {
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
"use client";  // Still needed for useState, but trackAction works anywhere

import { useState } from "react";
import { trackAction } from "user-journey-analytics";

export default function ContactForm() {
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

Metadata is included in both the exported `JourneyData` and sent to your backend API (if configured). Use metadata for rich analytics and detailed tracking.

```tsx
import { trackAction } from "user-journey-analytics";

export default function ProductCard({ productId, productName }) {
  const handleAddToCart = () => {
    trackAction("Product: Add to Cart", {
      productId,
      productName,
      price: 29.99,
      category: "electronics",
      timestamp: Date.now(),
      userAgent: typeof window !== "undefined" ? navigator.userAgent : ""
    });
  };

  return (
    <button onClick={handleAddToCart}>
      Add to Cart
    </button>
  );
}
```

**Note:** Metadata is included in the exported `JourneyData` when you call `exportJourney()`, and it's also sent to your backend API if configured.

### Export Journey Data

```tsx
"use client";  

import { exportJourney } from "user-journey-analytics";

export default function ExportButton() {
  const handleExport = () => {
    const data = exportJourney();
    
    // Download as JSON file
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `journey-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return <button onClick={handleExport}>Export Journey</button>;
}
```

### Export to CSV

You can convert the exported journey data to CSV format and download it as a `.csv` file for analysis in spreadsheet applications. Metadata is included in the exported data and can be included in your CSV export.

See the [demo application](https://github.com/Nimra-Zahoor/demo-user-journey) for complete CSV export implementation examples.

### Clear Journey Data

```tsx
import { clearJourney } from "user-journey-analytics";

export default function ClearButton() {
  const handleClear = () => {
    if (typeof window !== "undefined" && confirm("Are you sure you want to clear all journey data?")) {
      clearJourney();
      console.log("Journey data cleared");
    }
  };

  return <button onClick={handleClear}>Clear Journey</button>;
}
```


### How It Works

```
Server Component (layout.tsx)
  └─ <JourneyProvider> (server component)
       └─ <JourneyProviderClient> (client component)
            ├─ Tracks page navigation
            ├─ Handles browser APIs
            └─ Manages analytics store
```

---

## API Reference

### `JourneyProvider`


Provider component that automatically tracks page navigation and calculates analytics.

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `appName` | `string` | `undefined` | Optional name for your application. Appears in exported journey data. |
| `devOnly` | `boolean` | `false` | If `true`, tracking only works when `NODE_ENV === "development"`. Automatically disables in production builds. |
| `persist` | `boolean` | `true` | If `true`, saves journey data to `localStorage`. Data survives page refreshes and browser restarts. |
| `session` | `boolean` | `false` | If `true`, uses `sessionStorage` for one journey per browser tab/window. Data clears when tab is closed. |
| `storageKey` | `string` | `"user-journey-analytics"` | Custom key for localStorage/sessionStorage. Use this if you need multiple separate trackers. |
| `endpoint` | `string` | `undefined` |  Backend API endpoint to send events to (e.g., `/api/journey`). If provided, events are batched and sent to backend. |
| `apiKey` | `string` | `undefined` |  API key for backend authentication. Sent via `Authorization: Bearer` header or URL param. |
| `flushInterval` | `number` | `30000` |  Time in milliseconds between automatic flushes (default: 30 seconds). |
| `batchSize` | `number` | `10` |  Number of events to buffer before auto-flushing (default: 10). |

#### Example

```tsx
<JourneyProvider
  appName="My E-commerce App"
  devOnly={true}
  session={true}
  storageKey="my-custom-key"
>
  {children}
</JourneyProvider>
```

> **Note**: `persist` defaults to `true`, so journey data is automatically saved to `localStorage` unless explicitly set to `false`.

> **Note**: If both `persist` and `session` are enabled, `sessionStorage` takes precedence.

---


**Parameters:**
- `action` (string): Description of the action being tracked
- `metadata` (optional): Custom metadata object to attach to the action. Metadata is included in exported `JourneyData` and sent to backend (if configured).
- `devOnly` (optional): If `true`, only tracks when `NODE_ENV === "development"`

**Example:**

```tsx
// Works in server components, client components, API routes - anywhere!
import { trackAction } from "user-journey-analytics";

// In a server component
export default function ServerButton() {
  return (
    <button onClick={() => trackAction("Server Button Clicked")}>
      Click Me
    </button>
  );
}

// In an API route
export async function POST(request: Request) {
  trackAction("API: Request Received");
  // ...
}

// With metadata
trackAction("Product: Add to Cart", {
  productId: "123",
  price: 29.99,
  category: "electronics"
});

// Dev-only mode
trackAction("Dev Action", undefined, true);
```

#### `exportJourney(devOnly?: boolean): JourneyData`

Export full journey data as JSON for analysis.

**Important:** Journey tracking happens **client-side** (in the browser), so journey data is stored in browser storage (localStorage/sessionStorage). This function should be called from **client components** where the actual journey data exists. Calling it on the server will return empty data since there's no journey data on the server.

**Parameters:**
- `devOnly` (optional): If `true`, only exports when `NODE_ENV === "development"`

**Returns:** `JourneyData` object (see [JourneyData Type](#journeydata-type) section). Returns empty structure on server-side since tracking is client-side only.

**Example:**

```tsx
"use client";  // Required - journey data exists only on client-side

import { exportJourney } from "user-journey-analytics";

export default function ExportButton() {
  const handleExport = () => {
    // This works because we're in a client component
    const data = exportJourney();
    console.log(data.pages);     // Array of visited pages
    console.log(data.actions);   // Array of tracked actions
    console.log(data.pageVisits); // Array of page visits with timing

    // Download as JSON file
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `journey-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return <button onClick={handleExport}>Export Journey</button>;
}
```

#### `clearJourney(devOnly?: boolean): void`

Reset all journey data. Works in both client and server environments (server-side is a no-op).

**Parameters:**
- `devOnly` (optional): If `true`, only clears when `NODE_ENV === "development"`

**Example:**

```tsx
import { clearJourney } from "user-journey-analytics";

// Clear all journey data
clearJourney();

// Dev-only clear
clearJourney(true);
```

#### `flush(devOnly?: boolean): Promise<void>`

Manually flush pending events to backend (if endpoint is configured). Works in both client and server environments (server-side is a no-op).

**Parameters:**
- `devOnly` (optional): If `true`, only flushes when `NODE_ENV === "development"`

**Returns:** Promise that resolves when flush is complete

**Example:**

```tsx
import { flush } from "user-journey-analytics";

// Flush events to backend
await flush();

// With error handling
try {
  await flush();
  console.log("Events flushed successfully");
} catch (error) {
  console.error("Failed to flush events:", error);
}
```

#### Complete Example: Using Direct Exports

```tsx
// app/actions/page.tsx - Server Component (no "use client" needed!)
import { trackAction, exportJourney, clearJourney, flush } from "user-journey-analytics";

export default function ActionsPage() {
  const handleTrack = () => {
    trackAction("Server Component: Button Clicked", {
      page: "/actions",
      timestamp: Date.now()
    });
  };

  const handleExport = () => {
    const data = exportJourney();
    console.log("Journey data:", data);
  };

  const handleClear = () => {
    clearJourney();
    console.log("Journey cleared");
  };

  const handleFlush = async () => {
    await flush();
    console.log("Events flushed");
  };

  return (
    <div>
      <button onClick={handleTrack}>Track Action</button>
      <button onClick={handleExport}>Export</button>
      <button onClick={handleClear}>Clear</button>
      <button onClick={handleFlush}>Flush</button>
    </div>
  );
}
```

> **Note**: Direct exports gracefully handle server-side calls (no-op with development warnings). They're designed to work seamlessly in both server and client environments.

---

### `usePagesRouter(options)`

Hook for Pages Router integration (alternative to `JourneyProvider`).

#### Options

Same as `JourneyProvider` props:

- `appName?: string`
- `devOnly?: boolean`
- `persist?: boolean` - Save to localStorage (default: `true`)
- `session?: boolean` - Use sessionStorage
- `storageKey?: string` - Custom storage key
- `endpoint?: string` -  Backend API endpoint
- `apiKey?: string` -  API key for authentication
- `flushInterval?: number` -  Flush interval in milliseconds
- `batchSize?: number` -  Batch size for events

#### Example

```tsx
import { usePagesRouter } from "user-journey-analytics";

function MyApp({ Component, pageProps }) {
  usePagesRouter({ 
    appName: "My App",
    devOnly: true,
    session: true  // persist defaults to true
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
  metadata?: Record<string, unknown>;   // Optional metadata attached to the action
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
      "time": "2025-01-18T10:23:11.000Z",
      "metadata": {
        "productId": "123",
        "price": 29.99,
        "category": "electronics"
      }
    },
    {
      "page": "/checkout",
      "action": "Form: Payment Submitted",
      "time": "2025-01-18T10:25:30.000Z",
      "metadata": {
        "paymentMethod": "credit_card",
        "amount": 129.99
      }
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

Journey data is saved to `localStorage` by default and automatically restored when the page reloads. This allows journey data to survive page refreshes and browser restarts.

To disable persistence:

```tsx
<JourneyProvider persist={false}>
  {children}
</JourneyProvider>
```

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

1. **Server Component Support**: 
   - `JourneyProvider` can be used in **server components** (Next.js App Router) without the `"use client"` directive
   - **Direct exports** (`trackAction`, `exportJourney`, `clearJourney`, `flush`) work everywhere - server components, client components, API routes
   - **Recommendation**: Use direct exports for maximum flexibility (works everywhere)
   - Works seamlessly in both React and Next.js applications

2. **Analytics First**: All analytics are calculated and stored in the browser. Backend integration is completely optional.

3. **Metadata Handling**: 
   - Metadata passed to `trackAction()` is included in the exported `JourneyData` when you call `exportJourney()`
   - Metadata is also sent to your backend API (if configured)
   - Works independently - metadata is always available in exported data, regardless of backend configuration

4. **Flexible Usage**: Works great for development, QA, internal tools, and production applications. Use client-side only or optionally send to your backend.

5. **Storage Limitations**: 
   - `localStorage` has ~5-10MB limit
   - `sessionStorage` has ~5-10MB limit
   - Large journeys may hit storage limits

6. **Browser Support**: Requires browsers that support:
   - `localStorage` / `sessionStorage`
   - ES6+ features
   - Modern JavaScript APIs
   - `navigator.sendBeacon()` (for backend integration)

---

## Troubleshooting

### Tracking not working?

1. **Verify JourneyProvider is set up**: Make sure it wraps your app in `layout.tsx` (works in both server and client components)
2. **Use direct exports**: Direct exports (`trackAction`, `exportJourney`, etc.) work everywhere including server components, client components, and API routes
3. **Check devOnly mode**: If `devOnly={true}`, ensure `NODE_ENV === "development"`
4. **Browser console**: Check for any warnings or errors

### Data not persisting?

1. **Check persist prop**: `persist` defaults to `true`. If you've set `persist={false}`, persistence is disabled
2. **Check browser storage**: Verify localStorage is available and not disabled
3. **Storage quota**: Check if storage quota is exceeded

### TypeScript errors?

1. **Install types**: Types are included, no additional `@types` package needed
2. **Check imports**: Ensure you're importing from `"user-journey-analytics"`

---

## Optional: Backend API Integration

> **Note**: Backend integration is completely optional. The package works perfectly fine without it — all analytics are calculated and stored in the browser. You can export and analyze data without any backend.

For production use, you can optionally send events to your own backend API. This follows the same architecture as GA, Segment, and PostHog SDKs.

### Architecture Overview

```
Browser
 ├─ Analytics calculation (always happens)
 ├─ in-memory store
 ├─ localStorage (temporary buffer)
 └─ sendBeacon / fetch (optional)
        ↓
Your Backend API (any language, any framework)
        ↓
Your Database (Postgres, MongoDB, MySQL, SQLite, ClickHouse, etc.)
```

**Key Principles:**
- Analytics are always calculated in the browser
- Client buffers events and sends in batches (if endpoint provided)
- Uses `navigator.sendBeacon()` for reliable delivery
- localStorage acts as safety buffer, not source of truth
- Backend is optional — analytics work without it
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
import { flush } from "user-journey-analytics";

export default function FlushButton() {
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


## Package Information

- **Package Name**: `user-journey-analytics`
- **Version**: `1.04`
- **License**: MIT
- **Node Version**: >=16.0.0
- **Peer Dependencies**: 
  - `next`: >=13.0.0
  - `react`: >=18.0.0

---

## License

MIT © 2025 Nimra Zahoor

---

## Demo

A complete Next.js demo application showcasing all features:

- **GitHub**: [https://github.com/Nimra-Zahoor/demo-user-journey](https://github.com/Nimra-Zahoor/demo-user-journey)
- **Features**: 
  - Automatic page tracking
  - Action tracking with metadata
  - Backend API integration with SQLite
  - Export to JSON, CSV, and PDF
  - Real-time journey viewer
  - Database events viewer
  - Complete implementation examples

---

## Support

If you have questions or need help, please:
- Open an issue on [GitHub](https://github.com/Nimra-Zahoor/demo-user-journey/issues)
- Check existing issues and discussions

---

**Made with ❤️ for the Frontend Analytics community**
