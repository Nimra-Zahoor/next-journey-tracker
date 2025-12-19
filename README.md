# 🚀 user-journey-tracker

![npm](https://img.shields.io/npm/v/user-journey-tracker)
![license](https://img.shields.io/npm/l/user-journey-tracker)
![CI](https://github.com/Nimra-Zahoor/user-journey-tracker/actions/workflows/ci.yml/badge.svg)

A **lightweight, frontend-only customer journey tracker** for **Next.js** apps.
Track **page flows, user actions, and time spent** — **without analytics tools, backend, cookies, or accounts**.

---

## ✨ Why user-journey-tracker?

Most analytics tools are:

* Heavy
* Paid
* Backend-dependent
* Overkill for dashboards, POS, and MVPs

This package is built for **developers, QA, and product teams** who want:
✔ Simple setup
✔ Zero backend
✔ Full control over data
✔ Debug-friendly insights

---

## 🔥 Features

* 📍 Automatic page tracking (App Router & Pages Router)
* 🖱️ Manual action tracking (button clicks, events)
* ⏱️ Time spent per page
* 🧾 Export journey as JSON
* 🔁 Persistence - Journey survives page refresh
* 🧭 Session - One journey per browser session
* 🛡️ Dev-only mode - Automatically disables in production
* 🧠 No cookies, no tracking scripts
* ⚡ Tiny & fast

---

## 📦 Installation

```bash
npm install user-journey-tracker
```

or

```bash
yarn add user-journey-tracker
```

---

## 🛠️ Setup

> ⚠️ **Important**
> 
> This library works **only in Client Components**.
> Always use `"use client"` when using `JourneyProvider` or `useJourney()`.

### App Router (`app/layout.tsx`)

```tsx
"use client";

import { JourneyProvider } from "user-journey-tracker";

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

### Pages Router (`pages/_app.tsx`)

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

export default MyApp;
```

### Provider Options

```tsx
<JourneyProvider
  appName="My App"           // Optional: Name your app
  devOnly={true}              // Optional: Only track in development
  persist={true}              // Optional: Save to localStorage (survives refresh)
  session={true}              // Optional: One journey per browser session
  storageKey="custom-key"     // Optional: Custom storage key
>
  {children}
</JourneyProvider>
```

**Option Details:**
- `devOnly`: Automatically disables tracking in production builds
- `persist`: Saves journey data to localStorage, survives page refreshes
- `session`: Uses sessionStorage for one journey per browser tab/window
- `storageKey`: Custom key for localStorage/sessionStorage (default: `"user-journey-tracker"`)

---

## 🧠 API Reference

### `useJourney(devOnly?: boolean)`

Returns an object with the following methods:

- **`trackAction(action: string)`** – Track a user action (e.g., button clicks, form submissions)
- **`exportJourney()`** – Export full journey data as JSON (`JourneyData`)
- **`clearJourney()`** – Reset all journey data

**Parameters:**
- `devOnly` (optional): If `true`, only tracks when `NODE_ENV === "development"`

**Example:**
```tsx
const { trackAction, exportJourney, clearJourney } = useJourney();

trackAction("Button Clicked");
const data = exportJourney(); // Get all journey data
clearJourney(); // Reset journey
```

### `JourneyProvider`

Provider component that automatically tracks page navigation.

**Props:**
- `appName?: string` – Optional app name
- `devOnly?: boolean` – Only track in development (default: `false`)
- `persist?: boolean` – Save to localStorage (survives refresh, default: `false`)
- `session?: boolean` – Use sessionStorage (one journey per tab, default: `false`)
- `storageKey?: string` – Custom storage key (default: `"user-journey-tracker"`)

### `usePagesRouter(options)`

Hook for Pages Router integration (alternative to `JourneyProvider`).

**Options:**
- Same as `JourneyProvider` props

**Note:** If both `persist` and `session` are enabled, `sessionStorage` takes precedence.

---

## 🪝 Track Actions

Use `useJourney()` anywhere in your app.

```tsx
"use client";

import { useJourney } from "user-journey-tracker";

export default function AddCustomerButton() {
  const { trackAction } = useJourney();

  return (
    <button onClick={() => trackAction("Add Customer Clicked")}>
      Add Customer
    </button>
  );
}
```

---

## 📤 Export Journey Data

```tsx
const { exportJourney, clearJourney } = useJourney();

// Export current journey
const journeyData = exportJourney();
console.log(journeyData);

// Clear journey data
clearJourney();
```

### Example Output

```json
{
  "appName": "My App",
  "sessionStart": 1705572191000,
  "pages": ["/login", "/dashboard", "/cart"],
  "actions": [
    {
      "page": "/cart",
      "action": "Add Item",
      "time": "2025-01-18T10:23:11Z"
    }
  ],
  "pageVisits": [
    {
      "path": "/login",
      "timestamp": 1705572191000,
      "timeSpent": 2500
    },
    {
      "path": "/dashboard",
      "timestamp": 1705572193500,
      "timeSpent": 12000
    },
    {
      "path": "/cart",
      "timestamp": 1705572205500
    }
  ],
  "timestamps": {
    "/login": 1705572191000,
    "/dashboard": 1705572193500,
    "/cart": 1705572205500
  }
}
```

---

## 🔁 Persistence

Enable persistence to save journey data across page refreshes:

```tsx
<JourneyProvider persist={true}>
  {children}
</JourneyProvider>
```

Journey data is saved to `localStorage` and automatically restored when the page reloads.

> **Note:** If both `persist` and `session` are enabled, `sessionStorage` takes precedence.

---

## 🧭 Session Tracking

Track one journey per browser session (tab/window):

```tsx
<JourneyProvider session={true}>
  {children}
</JourneyProvider>
```

Journey data survives page refreshes but is automatically cleared when the browser tab/window is closed. Uses `sessionStorage` internally.

---

## 🛡️ Dev-Only Mode

Automatically disable tracking in production:

```tsx
<JourneyProvider devOnly={true}>
  {children}
</JourneyProvider>
```

When `devOnly={true}`, tracking only works when `NODE_ENV === "development"`. Perfect for development and QA environments.

---

## 🎯 Use Cases

* POS systems
* Admin dashboards
* QA bug reproduction
* User flow debugging
* MVP analytics without vendors
* Internal tool analytics

---

## ⚠️ Notes

* Works **only on client components**
* Does not send data anywhere
* Best used in **development or internal tools**
* `persist` and `session` can be used together or independently

---

## 🧩 Roadmap

* ✅ Session-based tracking
* ⬜ Drop-off detection
* ⬜ CSV export
* ⬜ Page duration heatmap
* ⬜ DevTools overlay

---

## 📄 License

MIT © 2025 Nimra Zahoor

---

## 🤝 Contributing

Contributions are welcome!
Feel free to open issues or submit PRs.
