# user-journey-analytics

A lightweight user journey tracker for React applications. Track page flows, user actions, and time spent with optional backend integration. Works with any backend and any database - no analytics tools, cookies, or accounts required.

**Hook-free core** - Just import and use functions directly in your React components. No hooks required!

## Features

- **Automatic page tracking** - Auto-detects page navigation via browser History API
- **Manual page tracking** - Track pages programmatically with `trackPage()`
- **Manual action tracking** - Track button clicks, form submissions, custom events
- **Time spent per page** - Automatic calculation of user engagement
- **Metadata support** - Attach custom metadata to actions
- **Export journey data** - Get full journey as JSON for analysis
- **Persistence** - Journey data survives page refreshes (localStorage)
- **Optional backend** - Send events to your own API
- **TypeScript support** - Full type definitions included

## Installation

```bash
npm install user-journey-analytics
```

## Quick Start (React)

### 1. Wrap Your App with JourneyProvider

The `JourneyProvider` automatically tracks page navigation using the browser History API. 

```tsx
// App.tsx or main entry point
import { JourneyProvider } from "user-journey-analytics";

function App() {
  return (
    <JourneyProvider appName="My App">
      {/* Your app content */}
    </JourneyProvider>
  );
}
```

### 2. Track Actions

Just import and use!

```tsx
import { trackAction } from "user-journey-analytics";

function MyButton() {
  return (
    <button onClick={() => trackAction("Button: Get Started Clicked")}>
      Get Started
    </button>
  );
}
```

That's it! Page navigation is automatically tracked.


## Usage

### Automatic Page Tracking

The `JourneyProvider` automatically tracks page navigation:
```tsx
import { trackPage } from "user-journey-analytics";

// Track page manually
trackPage("/about");
trackPage("/products?category=electronics");

// Example with React Router
import { useNavigate } from "react-router-dom";
import { trackPage } from "user-journey-analytics";

function Navigation() {
  const navigate = useNavigate();
  
  const handleNavigate = (path: string) => {
    navigate(path);
    trackPage(path); // Manually track the navigation
  };
  
  return (
    <button onClick={() => handleNavigate("/about")}>
      Go to About
    </button>
  );
}
```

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

Hook-free provider component that automatically tracks page navigation using browser History API.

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
