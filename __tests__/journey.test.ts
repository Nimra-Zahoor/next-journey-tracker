import { describe, it, expect, beforeEach, vi } from 'vitest';
import { trackAction, exportJourney, clearJourney, flush } from '../src/journey';
import { journeyStore } from '../src/store';
import type { JourneyData } from '../src/types';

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

describe('Direct Journey Exports', () => {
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
    
    // Initialize store
    journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
  });

  describe('trackAction', () => {
    it('should be exported and callable', () => {
      expect(trackAction).toBeDefined();
      expect(typeof trackAction).toBe('function');
    });

    it('should track an action without metadata', () => {
      trackAction('Test Action');
      
      const data = exportJourney();
      expect(data.actions.length).toBeGreaterThan(0);
      expect(data.actions[0].action).toBe('Test Action');
      expect(data.actions[0].page).toBe('/test');
    });

    it('should track an action with metadata and include it in exported data', () => {
      const metadata = { productId: '123', price: 29.99 };
      trackAction('Product: Add to Cart', metadata);
      
      const data = exportJourney();
      expect(data.actions.length).toBeGreaterThan(0);
      expect(data.actions[0].action).toBe('Product: Add to Cart');
      expect(data.actions[0].metadata).toBeDefined();
      expect(data.actions[0].metadata).toEqual(metadata);
      expect(data.actions[0].metadata?.productId).toBe('123');
      expect(data.actions[0].metadata?.price).toBe(29.99);
    });

    it('should track multiple actions', () => {
      trackAction('Action 1');
      trackAction('Action 2');
      trackAction('Action 3');
      
      const data = exportJourney();
      expect(data.actions.length).toBe(3);
      expect(data.actions[0].action).toBe('Action 1');
      expect(data.actions[1].action).toBe('Action 2');
      expect(data.actions[2].action).toBe('Action 3');
    });

    it('should handle trackAction with devOnly=true in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      
      trackAction('Dev Action', undefined, true);
      
      const data = exportJourney();
      expect(data.actions.length).toBeGreaterThan(0);
      
      process.env.NODE_ENV = originalEnv;
    });

    it('should not track when devOnly=true in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      trackAction('Prod Action', undefined, true);
      
      const data = exportJourney();
      expect(data.actions.length).toBe(0);
      
      process.env.NODE_ENV = originalEnv;
    });

    it('should handle different page paths', () => {
      Object.defineProperty(window, 'location', {
        value: {
          pathname: '/products',
          search: '?id=123',
        },
        writable: true,
      });
      
      trackAction('Product View');
      
      const data = exportJourney();
      expect(data.actions[0].page).toBe('/products?id=123');
    });

    it('should handle server-side gracefully (no-op)', () => {
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;
      
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      expect(() => {
        trackAction('Server Action');
      }).not.toThrow();
      
      // Restore window
      global.window = originalWindow;
      consoleSpy.mockRestore();
    });
  });

  describe('exportJourney', () => {
    it('should be exported and callable', () => {
      expect(exportJourney).toBeDefined();
      expect(typeof exportJourney).toBe('function');
    });

    it('should return journey data structure', () => {
      const data = exportJourney();
      
      expect(data).toHaveProperty('pages');
      expect(data).toHaveProperty('actions');
      expect(data).toHaveProperty('pageVisits');
      expect(data).toHaveProperty('timestamps');
      expect(data).toHaveProperty('sessionStart');
      expect(Array.isArray(data.pages)).toBe(true);
      expect(Array.isArray(data.actions)).toBe(true);
      expect(Array.isArray(data.pageVisits)).toBe(true);
      expect(typeof data.timestamps).toBe('object');
      expect(typeof data.sessionStart).toBe('number');
    });

    it('should return empty arrays when no data is tracked', () => {
      const data = exportJourney();
      
      expect(data.pages).toEqual([]);
      expect(data.actions).toEqual([]);
      expect(data.pageVisits).toEqual([]);
      expect(data.timestamps).toEqual({});
    });

    it('should include tracked actions', () => {
      trackAction('Test Action');
      
      const data = exportJourney();
      expect(data.actions.length).toBe(1);
      expect(data.actions[0].action).toBe('Test Action');
      expect(data.actions[0].page).toBe('/test');
      expect(data.actions[0].time).toBeDefined();
    });

    it('should include tracked pages', () => {
      journeyStore.addPage('/home');
      journeyStore.addPage('/about');
      
      const data = exportJourney();
      expect(data.pages.length).toBeGreaterThan(0);
      expect(data.pages).toContain('/home');
      expect(data.pages).toContain('/about');
    });

    it('should include page visits', () => {
      journeyStore.addPage('/home');
      journeyStore.addPage('/about');
      
      const data = exportJourney();
      expect(data.pageVisits.length).toBeGreaterThan(0);
      expect(data.pageVisits[0]).toHaveProperty('path');
      expect(data.pageVisits[0]).toHaveProperty('timestamp');
    });

    it('should return empty data on server-side', () => {
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;
      
      const data = exportJourney();
      
      expect(data.pages).toEqual([]);
      expect(data.actions).toEqual([]);
      expect(data.pageVisits).toEqual([]);
      expect(data.timestamps).toEqual({});
      expect(typeof data.sessionStart).toBe('number');
      
      // Restore window
      global.window = originalWindow;
    });

    it('should handle devOnly parameter', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      
      trackAction('Dev Action', undefined, true);
      
      const data = exportJourney(true);
      expect(data.actions.length).toBe(1);
      
      process.env.NODE_ENV = 'production';
      const dataProd = exportJourney(true);
      expect(dataProd.actions).toEqual([]);
      
      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('clearJourney', () => {
    it('should be exported and callable', () => {
      expect(clearJourney).toBeDefined();
      expect(typeof clearJourney).toBe('function');
    });

    it('should clear all journey data', () => {
      // Add some data
      trackAction('Action 1');
      trackAction('Action 2');
      journeyStore.addPage('/test');
      
      // Verify data exists
      let data = exportJourney();
      expect(data.actions.length).toBe(2);
      expect(data.pages.length).toBeGreaterThan(0);
      
      // Clear
      clearJourney();
      
      // Verify data is cleared
      data = exportJourney();
      expect(data.actions).toEqual([]);
      expect(data.pages).toEqual([]);
      expect(data.pageVisits).toEqual([]);
      expect(data.timestamps).toEqual({});
    });

    it('should reset session start time after clear', () => {
      const beforeClear = exportJourney().sessionStart;
      
      // Wait a bit
      const wait = new Promise(resolve => setTimeout(resolve, 10));
      
      wait.then(() => {
        clearJourney();
        const afterClear = exportJourney().sessionStart;
        expect(afterClear).toBeGreaterThan(beforeClear);
      });
    });

    it('should handle devOnly parameter', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      
      trackAction('Action');
      clearJourney(true);
      
      const data = exportJourney();
      expect(data.actions).toEqual([]);
      
      process.env.NODE_ENV = 'production';
      trackAction('Action 2');
      clearJourney(true); // Should not clear in production
      
      const data2 = exportJourney();
      expect(data2.actions.length).toBe(1); // Still has action because clear was no-op
      
      process.env.NODE_ENV = originalEnv;
    });

    it('should handle server-side gracefully (no-op)', () => {
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;
      
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      expect(() => {
        clearJourney();
      }).not.toThrow();
      
      // Restore window
      global.window = originalWindow;
      consoleSpy.mockRestore();
    });
  });

  describe('flush', () => {
    it('should be exported and callable', () => {
      expect(flush).toBeDefined();
      expect(typeof flush).toBe('function');
    });

    it('should return a promise', () => {
      const result = flush();
      expect(result).toBeInstanceOf(Promise);
    });

    it('should resolve successfully when called', async () => {
      await expect(flush()).resolves.toBeUndefined();
    });

    it('should work without endpoint configured', async () => {
      journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
      await expect(flush()).resolves.toBeUndefined();
    });

    it('should handle devOnly parameter', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      
      await expect(flush(true)).resolves.toBeUndefined();
      
      process.env.NODE_ENV = 'production';
      await expect(flush(true)).resolves.toBeUndefined();
      
      process.env.NODE_ENV = originalEnv;
    });

    it('should handle server-side gracefully (no-op)', async () => {
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;
      
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      await expect(flush()).resolves.toBeUndefined();
      
      // Restore window
      global.window = originalWindow;
      consoleSpy.mockRestore();
    });
  });

  describe('Integration tests', () => {
    it('should work together: track -> export -> clear -> export', () => {
      // Track actions
      trackAction('Action 1');
      trackAction('Action 2', { metadata: 'test' });
      
      // Export and verify
      let data = exportJourney();
      expect(data.actions.length).toBe(2);
      
      // Clear
      clearJourney();
      
      // Export again and verify cleared
      data = exportJourney();
      expect(data.actions).toEqual([]);
    });

    it('should track action, export, and flush in sequence', async () => {
      trackAction('Flush Test Action');
      
      const data = exportJourney();
      expect(data.actions.length).toBe(1);
      
      await flush();
      // Flush should complete without errors
      expect(true).toBe(true);
    });

    it('should handle multiple rapid trackAction calls', () => {
      for (let i = 0; i < 10; i++) {
        trackAction(`Action ${i}`, { index: i });
      }
      
      const data = exportJourney();
      expect(data.actions.length).toBe(10);
      
      data.actions.forEach((action, index) => {
        expect(action.action).toBe(`Action ${index}`);
      });
    });
  });
});

