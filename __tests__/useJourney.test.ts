import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useJourney } from '../src/useJourney';
import { journeyStore } from '../src/store';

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

describe('useJourney Hook - Client Component', () => {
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

    Object.defineProperty(window, 'location', {
      value: {
        pathname: '/test',
        search: '',
      },
      writable: true,
    });

    // Clear store before each test
    journeyStore.clear();
  });

  it('should export useJourney hook', () => {
    expect(useJourney).toBeDefined();
    expect(typeof useJourney).toBe('function');
  });

  it('should have "use client" directive in source code', async () => {
    const fs = await import('fs/promises');
    const path = await import('path');
    const hookPath = path.join(process.cwd(), 'src', 'useJourney.ts');
    const sourceCode = await fs.readFile(hookPath, 'utf-8');
    
    expect(sourceCode).toContain('"use client"');
  });

  it('should return trackAction function', () => {
    // Initialize store first
    journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
    
    const result = useJourney();
    expect(result).toHaveProperty('trackAction');
    expect(typeof result.trackAction).toBe('function');
  });

  it('should return exportJourney function', () => {
    journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
    
    const result = useJourney();
    expect(result).toHaveProperty('exportJourney');
    expect(typeof result.exportJourney).toBe('function');
  });

  it('should return clearJourney function', () => {
    journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
    
    const result = useJourney();
    expect(result).toHaveProperty('clearJourney');
    expect(typeof result.clearJourney).toBe('function');
  });

  it('should return flush function', () => {
    journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
    
    const result = useJourney();
    expect(result).toHaveProperty('flush');
    expect(typeof result.flush).toBe('function');
  });

  it('should handle trackAction calls in client environment', () => {
    journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
    
    const { trackAction } = useJourney();
    
    // Should not throw in client environment
    expect(() => {
      trackAction('Test Action');
    }).not.toThrow();
  });

  it('should handle trackAction with metadata', () => {
    journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
    
    const { trackAction } = useJourney();
    
    expect(() => {
      trackAction('Test Action', { key: 'value', count: 123 });
    }).not.toThrow();
  });

  it('should export journey data correctly', () => {
    journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
    
    // Add some data
    journeyStore.addPage('/test');
    journeyStore.addAction('/test', 'Test Action');
    
    const { exportJourney } = useJourney();
    const data = exportJourney();
    
    expect(data).toHaveProperty('pages');
    expect(data).toHaveProperty('actions');
    expect(data).toHaveProperty('pageVisits');
    expect(data).toHaveProperty('timestamps');
    expect(data).toHaveProperty('sessionStart');
    expect(Array.isArray(data.pages)).toBe(true);
    expect(Array.isArray(data.actions)).toBe(true);
  });

  it('should handle clearJourney correctly', () => {
    journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
    
    // Add some data
    journeyStore.addPage('/test');
    
    const { clearJourney, exportJourney } = useJourney();
    
    // Clear should not throw
    expect(() => {
      clearJourney();
    }).not.toThrow();
    
    // Data should be cleared
    const data = exportJourney();
    expect(data.pages).toEqual([]);
    expect(data.actions).toEqual([]);
  });
});

