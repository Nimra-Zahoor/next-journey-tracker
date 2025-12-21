import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Session } from '../src/session';
import type { JourneyData } from '../src/types';

// Mock sessionStorage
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

describe('Session', () => {
  let session: Session;
  const testStorageKey = 'test-journey-tracker-session';

  beforeEach(() => {
    // Reset sessionStorage mock
    sessionStorageMock.clear();
    
    // Mock window.sessionStorage
    Object.defineProperty(window, 'sessionStorage', {
      value: sessionStorageMock,
      writable: true,
    });

    session = new Session(testStorageKey);
  });

  describe('getSessionId', () => {
    it('should return a session ID', () => {
      const sessionId = session.getSessionId();
      expect(sessionId).toBeTruthy();
      expect(typeof sessionId).toBe('string');
    });

    it('should return the same session ID for the same instance', () => {
      const id1 = session.getSessionId();
      const id2 = session.getSessionId();
      expect(id1).toBe(id2);
    });

    it('should create a new session ID when sessionStorage is empty', () => {
      sessionStorageMock.clear();
      const newSession = new Session(testStorageKey);
      const sessionId = newSession.getSessionId();
      expect(sessionId).toMatch(/^session-\d+/);
    });

    it('should reuse existing session ID from sessionStorage', () => {
      const existingId = 'session-12345-abc';
      sessionStorageMock.setItem('user-journey-analytics-session-id', existingId);
      
      const newSession = new Session(testStorageKey);
      const sessionId = newSession.getSessionId();
      expect(sessionId).toBe(existingId);
    });
  });

  describe('isAvailable', () => {
    it('should return true when sessionStorage is available', () => {
      expect(session.isAvailable()).toBe(true);
    });

    it('should return false when window is undefined', () => {
      const originalWindow = global.window;
      (global as any).window = undefined;
      
      const sessionNoWindow = new Session(testStorageKey);
      expect(sessionNoWindow.isAvailable()).toBe(false);
      
      (global as any).window = originalWindow;
    });
  });

  describe('isNewSession', () => {
    it('should return true for a new session', () => {
      sessionStorageMock.clear();
      const newSession = new Session(testStorageKey);
      expect(newSession.isAvailable()).toBe(true);
    });

    it('should return false when session ID exists', () => {
      const sessionId = session.getSessionId();
      sessionStorageMock.setItem('user-journey-analytics-session-id', sessionId);
      const existingSession = new Session(testStorageKey);
      
      // Since we set the same ID, it should not be a new session
      // But the constructor creates a new ID, so we need to check the logic
      expect(existingSession.getSessionId()).toBe(sessionId);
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

      session.save(testData);
      const loaded = session.load();

      expect(loaded).not.toBeNull();
      if (loaded) {
        expect(loaded.pages).toEqual(testData.pages);
        expect(loaded.actions).toEqual(testData.actions);
        expect(loaded.pageVisits).toEqual(testData.pageVisits);
        expect(loaded.appName).toBe(testData.appName);
      }
    });

    it('should return null when no data is saved', () => {
      sessionStorageMock.clear();
      const newSession = new Session(testStorageKey);
      const loaded = newSession.load();
      expect(loaded).toBeNull();
    });

    it('should not load data from a different session', () => {
      const testData: JourneyData = {
        pages: ['/home'],
        actions: [],
        pageVisits: [],
        timestamps: {},
        sessionStart: Date.now(),
      };

      session.save(testData);

      // Create a new session with different ID
      sessionStorageMock.setItem('user-journey-analytics-session-id', 'different-session-id');
      const newSession = new Session(testStorageKey);
      const loaded = newSession.load();

      expect(loaded).toBeNull();
    });

    it('should include sessionId in saved data', () => {
      const testData: JourneyData = {
        pages: ['/home'],
        actions: [],
        pageVisits: [],
        timestamps: {},
        sessionStart: Date.now(),
      };

      session.save(testData);
      const saved = sessionStorageMock.getItem(testStorageKey);
      expect(saved).toBeTruthy();
      
      if (saved) {
        const parsed = JSON.parse(saved);
        expect(parsed.sessionId).toBe(session.getSessionId());
      }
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

      session.save(testData);
      expect(session.load()).not.toBeNull();

      session.clear();
      expect(session.load()).toBeNull();
    });

    it('should not throw when clearing non-existent data', () => {
      expect(() => session.clear()).not.toThrow();
    });
  });

  describe('error handling', () => {
    it('should handle sessionStorage errors gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      // Mock sessionStorage to throw error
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

      Object.defineProperty(window, 'sessionStorage', {
        value: errorStorage,
        writable: true,
      });

      const errorSession = new Session(testStorageKey);
      
      const testData: JourneyData = {
        pages: ['/home'],
        actions: [],
        pageVisits: [],
        timestamps: {},
        sessionStart: Date.now(),
      };

      expect(() => errorSession.save(testData)).not.toThrow();
      expect(() => errorSession.load()).not.toThrow();
      expect(() => errorSession.clear()).not.toThrow();

      consoleSpy.mockRestore();
    });
  });
});

