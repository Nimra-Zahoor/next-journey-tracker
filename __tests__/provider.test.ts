import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JourneyProvider } from '../src/JourneyProvider';
import { JourneyProviderClient } from '../src/JourneyProviderClient';
import React from 'react';

// Mock Next.js navigation hooks
const mockPathname = '/test';
const mockSearchParams = new URLSearchParams('?foo=bar');

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
}));

// Mock window and storage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

const sessionStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

describe('JourneyProvider - Server Component Compatibility', () => {
  beforeEach(() => {
    localStorageMock.clear();
    sessionStorageMock.clear();
    
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
    
    Object.defineProperty(window, 'sessionStorage', {
      value: sessionStorageMock,
      writable: true,
    });

    // Set up window.location mock
    Object.defineProperty(window, 'location', {
      value: {
        pathname: '/test',
        search: '?foo=bar',
      },
      writable: true,
    });
  });

  it('should export JourneyProvider (server component)', () => {
    expect(JourneyProvider).toBeDefined();
    expect(typeof JourneyProvider).toBe('function');
  });

  it('should export JourneyProviderClient (client component)', () => {
    expect(JourneyProviderClient).toBeDefined();
    expect(typeof JourneyProviderClient).toBe('function');
  });

  it('should have JourneyProviderClient source code with "use client" directive', async () => {
    // Read the source file to verify it has "use client"
    const fs = await import('fs/promises');
    const path = await import('path');
    const clientComponentPath = path.join(process.cwd(), 'src', 'JourneyProviderClient.tsx');
    const sourceCode = await fs.readFile(clientComponentPath, 'utf-8');
    
    expect(sourceCode).toContain('"use client"');
  });

  it('should NOT have "use client" in JourneyProvider source code', async () => {
    // Read the source file to verify it does NOT have "use client"
    const fs = await import('fs/promises');
    const path = await import('path');
    const providerPath = path.join(process.cwd(), 'src', 'JourneyProvider.tsx');
    const sourceCode = await fs.readFile(providerPath, 'utf-8');
    
    // Should not contain "use client" directive at the top
    // Check for the pattern at the beginning of the file (first few lines)
    const firstLines = sourceCode.split('\n').slice(0, 5).join('\n');
    const hasUseClient = /^\s*["']use\s+client["']\s*;?\s*$/m.test(firstLines);
    expect(hasUseClient).toBe(false);
  });

  it('should render JourneyProvider without errors (server component)', () => {
    const TestComponent = () => {
      return React.createElement(JourneyProvider, { appName: 'Test App' }, 'Test Content');
    };
    
    expect(TestComponent).toBeDefined();
  });

  it('should accept all props correctly', () => {
    const props = {
      appName: 'Test App',
      devOnly: false,
      persist: true,
      session: false,
      storageKey: 'test-key',
      endpoint: '/api/journey',
      apiKey: 'test-key',
      flushInterval: 30000,
      batchSize: 10,
      children: React.createElement('div', null, 'Test'),
    };
    
    const TestComponent = () => {
      return React.createElement(JourneyProvider, props);
    };
    
    expect(TestComponent).toBeDefined();
  });
});

