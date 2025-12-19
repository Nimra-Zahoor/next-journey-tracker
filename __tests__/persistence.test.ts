import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Persistence } from '../src/persistence';
import type { JourneyData } from '../src/types';

// Mock localStorage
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

describe('Persistence', () => {
  let persistence: Persistence;
  const testStorageKey = 'test-journey-tracker';

  beforeEach(() => {
    // Reset localStorage mock
    localStorageMock.clear();
    
    // Mock window.localStorage
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });

    persistence = new Persistence(testStorageKey);
  });

  describe('isAvailable', () => {
    it('should return true when localStorage is available', () => {
      expect(persistence.isAvailable()).toBe(true);
    });

    it('should return false when window is undefined', () => {
      const originalWindow = global.window;
      (global as any).window = undefined;
      
      const persistenceNoWindow = new Persistence(testStorageKey);
      expect(persistenceNoWindow.isAvailable()).toBe(false);
      
      (global as any).window = originalWindow;
    });
  });

  describe('save and load', () => {
    it('should save and load journey data', () => {
      const testData: JourneyData = {
        pages: ['/home', '/about'],
        actions: [
          { page: '/home', action: 'click', time: '2025-01-01T00:00:00Z' },
        ],
        pageVisits: [
          { path: '/home', timestamp: 1000 },
          { path: '/about', timestamp: 2000, timeSpent: 1000 },
        ],
        timestamps: { '/home': 1000, '/about': 2000 },
        sessionStart: 1000,
        appName: 'Test App',
      };

      persistence.save(testData);
      const loaded = persistence.load();

      expect(loaded).toEqual(testData);
    });

    it('should return null when no data is saved', () => {
      const loaded = persistence.load();
      expect(loaded).toBeNull();
    });

    it('should use custom storage key', () => {
      const customKey = 'custom-key';
      const customPersistence = new Persistence(customKey);
      const testData: JourneyData = {
        pages: ['/test'],
        actions: [],
        pageVisits: [],
        timestamps: {},
        sessionStart: Date.now(),
      };

      customPersistence.save(testData);
      expect(localStorageMock.getItem(customKey)).toBeTruthy();
    });
  });

  describe('clear', () => {
    it('should clear saved data', () => {
      const testData: JourneyData = {
        pages: ['/home'],
        actions: [],
        pageVisits: [],
        timestamps: {},
        sessionStart: Date.now(),
      };

      persistence.save(testData);
      expect(persistence.load()).not.toBeNull();

      persistence.clear();
      expect(persistence.load()).toBeNull();
    });

    it('should not throw when clearing non-existent data', () => {
      expect(() => persistence.clear()).not.toThrow();
    });
  });

  describe('error handling', () => {
    it('should handle localStorage errors gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      // Mock localStorage to throw error
      const errorStorage = {
        getItem: () => {
          throw new Error('Storage error');
        },
        setItem: () => {
          throw new Error('Storage error');
        },
        removeItem: () => {
          throw new Error('Storage error');
        },
      };

      Object.defineProperty(window, 'localStorage', {
        value: errorStorage,
        writable: true,
      });

      const errorPersistence = new Persistence(testStorageKey);
      
      const testData: JourneyData = {
        pages: ['/home'],
        actions: [],
        pageVisits: [],
        timestamps: {},
        sessionStart: Date.now(),
      };

      expect(() => errorPersistence.save(testData)).not.toThrow();
      expect(() => errorPersistence.load()).not.toThrow();
      expect(() => errorPersistence.clear()).not.toThrow();

      consoleSpy.mockRestore();
    });
  });
});

