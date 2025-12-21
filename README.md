# 🚀 user-journey-tracker

[![npm](https://img.shields.io/npm/v/user-journey-tracker)](https://www.npmjs.com/package/user-journey-tracker)
[![license](https://img.shields.io/npm/l/user-journey-tracker)](https://github.com/Nimra-Zahoor/user-journey-tracker/blob/main/LICENSE)
[![CI](https://github.com/Nimra-Zahoor/user-journey-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/Nimra-Zahoor/user-journey-tracker/actions)

A **lightweight, frontend-only customer journey tracker** for **Next.js** applications. Track **page flows, user actions, and time spent** — **without analytics tools, backend, cookies, or accounts**.

## ✨ Why user-journey-tracker?

Most analytics tools are:
- 🔴 Heavy and bloated
- 💰 Paid subscriptions required
- 🔌 Backend-dependent
- 🎯 Overkill for dashboards, POS systems, and MVPs

This package is built for **developers, QA teams, and product managers** who want:
- ✅ **Simple setup** - One provider, zero configuration
- ✅ **Zero backend** - Everything runs client-side
- ✅ **Full control** - Your data stays in your app
- ✅ **Debug-friendly** - Export and analyze journey data easily
- ✅ **Privacy-first** - No cookies, no external tracking
- ✅ **Lightweight** - Minimal bundle size impact

---

## 🔥 Features

- 📍 **Automatic page tracking** - Works with App Router & Pages Router
- 🖱️ **Manual action tracking** - Track button clicks, form submissions, custom events
- ⏱️ **Time spent per page** - Automatic calculation of user engagement
- 🧾 **Export journey data** - Get full journey as JSON for analysis
- 🔁 **Persistence** - Journey data survives page refreshes (localStorage)
- 🧭 **Session tracking** - One journey per browser tab/window (sessionStorage)
- 🛡️ **Dev-only mode** - Automatically disables in production builds
- 🧠 **No cookies** - Privacy-friendly, no external tracking scripts
- ⚡ **Tiny & fast** - Minimal performance impact
- 📦 **TypeScript support** - Full type definitions included

---

## 📦 Installation

```bash
npm install user-journey-tracker
```

or

```bash
yarn add user-journey-tracker
```

or

```bash
pnpm add user-journey-tracker
```

---

## 🛠️ Quick Start

### Step 1: Wrap Your App with JourneyProvider

> ⚠️ **Important**: This library works **only in Client Components**. Always use `"use client"` when using `JourneyProvider` or `useJourney()`.

#### App Router (`app/layout.tsx`)

```tsx
"use client";

import { JourneyProvider } from "user-journey-tracker";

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
import { usePagesRouter } from "user-journey-tracker";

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

import { useJourney } from "user-journey-tracker";

export default function MyButton() {
  const { trackAction } = useJourney();

  return (
    <button onClick={() => trackAction("Button: Get Started Clicked")}>
      Get Started
    </button>
  );
}
```

That's it! Page navigation is automatically tracked. 🎉

---

## 📚 API Reference

### `JourneyProvider`

Provider component that automatically tracks page navigation in Next.js App Router.

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `appName` | `string` | `undefined` | Optional name for your application. Appears in exported journey data. |
| `devOnly` | `boolean` | `false` | If `true`, tracking only works when `NODE_ENV === "development"`. Automatically disables in production builds. |
| `persist` | `boolean` | `false` | If `true`, saves journey data to `localStorage`. Data survives page refreshes and browser restarts. |
| `session` | `boolean` | `false` | If `true`, uses `sessionStorage` for one journey per browser tab/window. Data clears when tab is closed. |
| `storageKey` | `string` | `"user-journey-tracker"` | Custom key for localStorage/sessionStorage. Use this if you need multiple separate trackers. |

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

- **`trackAction(action: string): void`** - Track a user action
- **`exportJourney(): JourneyData`** - Export full journey data as JSON
- **`clearJourney(): void`** - Reset all journey data

#### Parameters

- `devOnly` (optional): If `true`, only tracks when `NODE_ENV === "development"`

#### Example

```tsx
"use client";

import { useJourney } from "user-journey-tracker";

export default function MyComponent() {
  const { trackAction, exportJourney, clearJourney } = useJourney();

  const handleClick = () => {
    trackAction("Button: Submit Form Clicked");
  };

  const handleExport = () => {
    const data = exportJourney();
    console.log(data);
    // Export to file, send to server, etc.
  };

  return (
    <div>
      <button onClick={handleClick}>Submit</button>
      <button onClick={handleExport}>Export Journey</button>
      <button onClick={clearJourney}>Clear Data</button>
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
- `persist?: boolean`
- `session?: boolean`
- `storageKey?: string`

#### Example

```tsx
import { usePagesRouter } from "user-journey-tracker";

function MyApp({ Component, pageProps }) {
  usePagesRouter({ 
    appName: "My App",
    devOnly: true,
    persist: true,
    session: true
  });

  return <Component {...pageProps} />;
}
```

---

## 📊 JourneyData Type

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

## 🎯 Usage Examples

### Track Button Clicks

```tsx
"use client";

import { useJourney } from "user-journey-tracker";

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
import { useJourney } from "user-journey-tracker";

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

### Export Journey Data

```tsx
"use client";

import { useJourney } from "user-journey-tracker";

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

### Export to CSV (Example)

```tsx
"use client";

import { useJourney } from "user-journey-tracker";

export default function CSVExportButton() {
  const { exportJourney } = useJourney();

  const exportToCSV = () => {
    const data = exportJourney();
    let csv = "Page,Timestamp,Time Spent (ms)\n";
    
    data.pageVisits.forEach((visit) => {
      csv += `"${visit.path}","${new Date(visit.timestamp).toISOString()}","${visit.timeSpent || 0}"\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `journey-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return <button onClick={exportToCSV}>Export CSV</button>;
}
```

---

## ⚙️ Configuration Options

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

## 🎯 Use Cases

- **POS Systems** - Track cashier workflows and identify bottlenecks
- **Admin Dashboards** - Monitor admin user journeys and feature usage
- **QA Testing** - Reproduce bugs with complete user journey data
- **User Flow Debugging** - Understand how users navigate your app
- **MVP Analytics** - Get insights without third-party analytics tools
- **Internal Tools** - Track usage of internal applications
- **A/B Testing** - Compare user journeys across different variants

---

## ⚠️ Important Notes

1. **Client Components Only**: Both `JourneyProvider` and `useJourney()` require client-side execution. Always use `"use client"` directive.

2. **No Data Transmission**: This package does **not** send data anywhere. All data stays in the browser. You control when and how to export it.

3. **Best for Development/Internal Tools**: While it works in production, it's best suited for development, QA, and internal tools.

4. **Storage Limitations**: 
   - `localStorage` has ~5-10MB limit
   - `sessionStorage` has ~5-10MB limit
   - Large journeys may hit storage limits

5. **Browser Support**: Requires browsers that support:
   - `localStorage` / `sessionStorage`
   - ES6+ features
   - Modern JavaScript APIs

---

## 🔧 Troubleshooting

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
2. **Check imports**: Ensure you're importing from `"user-journey-tracker"`

---

## 📦 Package Information

- **Package Name**: `user-journey-tracker`
- **Version**: `1.0.0`
- **License**: MIT
- **Node Version**: >=16.0.0
- **Peer Dependencies**: 
  - `next`: >=13.0.0
  - `react`: >=18.0.0

---

## 🧩 Roadmap

- ✅ Automatic page tracking
- ✅ Manual action tracking
- ✅ Time spent per page
- ✅ Persistence (localStorage)
- ✅ Session tracking (sessionStorage)
- ✅ Dev-only mode
- ✅ TypeScript support
- ⬜ Drop-off detection
- ⬜ Journey visualization
- ⬜ DevTools integration
- ⬜ Performance metrics

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

MIT © 2025 Nimra Zahoor

---

## 🔗 Links

- **npm**: [https://www.npmjs.com/package/user-journey-tracker](https://www.npmjs.com/package/user-journey-tracker)
- **GitHub**: [https://github.com/Nimra-Zahoor/user-journey-tracker](https://github.com/Nimra-Zahoor/user-journey-tracker)
- **Issues**: [https://github.com/Nimra-Zahoor/user-journey-tracker/issues](https://github.com/Nimra-Zahoor/user-journey-tracker/issues)

---

## 💬 Support

If you have questions or need help, please:
- Open an issue on [GitHub](https://github.com/Nimra-Zahoor/user-journey-tracker/issues)
- Check existing issues and discussions

---

**Made with ❤️ for the Next.js community**
