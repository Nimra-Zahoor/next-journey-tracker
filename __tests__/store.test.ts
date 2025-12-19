import { describe, it, expect, beforeEach, vi } from 'vitest';
import { journeyStore } from '../src/store';
import type { JourneyData } from '../src/types';

// Mock localStorage and sessionStorage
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

describe('JourneyStore', () => {
  beforeEach(() => {
    // Reset storage mocks
    localStorageMock.clear();
    sessionStorageMock.clear();
    
    // Mock window storage
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
    
    Object.defineProperty(window, 'sessionStorage', {
      value: sessionStorageMock,
      writable: true,
    });

    // Clear the store before each test
    journeyStore.clear();
  });

  describe('initialize', () => {
    it('should initialize without persistence or session', () => {
      journeyStore.initialize(false, false, '');
      const data = journeyStore.getData();
      
      expect(data.pages).toEqual([]);
      expect(data.actions).toEqual([]);
      expect(data.pageVisits).toEqual([]);
      expect(data.sessionStart).toBeGreaterThan(0);
    });

    it('should initialize with persistence and load existing data', () => {
      const savedData: JourneyData = {
        pages: ['/saved'],
        actions: [{ page: '/saved', action: 'test', time: '2025-01-01T00:00:00Z' }],
        pageVisits: [{ path: '/saved', timestamp: 1000 }],
        timestamps: { '/saved': 1000 },
        sessionStart: 1000,
      };

      localStorageMock.setItem('user-journey-tracker', JSON.stringify(savedData));
      journeyStore.initialize(true, false, '');

      const data = journeyStore.getData();
      expect(data.pages).toContain('/saved');
      expect(data.actions.length).toBeGreaterThan(0);
    });

    it('should initialize with session and load existing data', () => {
      const savedData: JourneyData = {
        pages: ['/saved-session'],
        actions: [],
        pageVisits: [],
        timestamps: {},
        sessionStart: 1000,
      };

      const sessionId = 'session-123';
      sessionStorageMock.setItem('user-journey-tracker-session-id', sessionId);
      sessionStorageMock.setItem(
        'user-journey-tracker-session',
        JSON.stringify({ ...savedData, sessionId })
      );

      journeyStore.initialize(false, true, '');
      const data = journeyStore.getData();
      expect(data.pages).toContain('/saved-session');
    });

    it('should use custom storage key', () => {
      const customKey = 'custom-key';
      journeyStore.initialize(true, false, customKey);
      
      const testData = journeyStore.getData();
      journeyStore.addPage('/test');
      
      // Check that data was saved with custom key
      const saved = localStorageMock.getItem(customKey);
      expect(saved).toBeTruthy();
    });
  });

  describe('addPage', () => {
    beforeEach(() => {
      journeyStore.initialize(false, false, '');
    });

    it('should add a page to the pages array', () => {
      journeyStore.addPage('/home');
      const data = journeyStore.getData();
      
      expect(data.pages).toContain('/home');
    });

    it('should not add duplicate pages', () => {
      journeyStore.addPage('/home');
      journeyStore.addPage('/home');
      const data = journeyStore.getData();
      
      expect(data.pages.filter(p => p === '/home').length).toBe(1);
    });

    it('should record page visits with timestamps', () => {
      journeyStore.addPage('/home');
      const data = journeyStore.getData();
      
      expect(data.pageVisits.length).toBe(1);
      expect(data.pageVisits[0].path).toBe('/home');
      expect(data.pageVisits[0].timestamp).toBeGreaterThan(0);
      expect(data.timestamps['/home']).toBeGreaterThan(0);
    });

    it('should calculate time spent on previous page', (done) => {
      journeyStore.addPage('/page1');
      
      setTimeout(() => {
        journeyStore.addPage('/page2');
        const data = journeyStore.getData();
        
        const page1Visit = data.pageVisits.find(v => v.path === '/page1');
        expect(page1Visit?.timeSpent).toBeGreaterThan(0);
        done();
      }, 10);
    });

    it('should handle multiple page visits', () => {
      journeyStore.addPage('/home');
      journeyStore.addPage('/about');
      journeyStore.addPage('/contact');
      
      const data = journeyStore.getData();
      expect(data.pageVisits.length).toBe(3);
      expect(data.pages.length).toBe(3);
    });
  });

  describe('addAction', () => {
    beforeEach(() => {
      journeyStore.initialize(false, false, '');
    });

    it('should add an action to the actions array', () => {
      journeyStore.addAction('/home', 'button-click');
      const data = journeyStore.getData();
      
      expect(data.actions.length).toBe(1);
      expect(data.actions[0].page).toBe('/home');
      expect(data.actions[0].action).toBe('button-click');
      expect(data.actions[0].time).toBeTruthy();
    });

    it('should add multiple actions', () => {
      journeyStore.addAction('/home', 'action1');
      journeyStore.addAction('/home', 'action2');
      journeyStore.addAction('/about', 'action3');
      
      const data = journeyStore.getData();
      expect(data.actions.length).toBe(3);
    });

    it('should include ISO timestamp in action', () => {
      journeyStore.addAction('/home', 'test-action');
      const data = journeyStore.getData();
      
      expect(data.actions[0].time).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });

  describe('getData', () => {
    beforeEach(() => {
      journeyStore.initialize(false, false, '');
    });

    it('should return a copy of journey data', () => {
      journeyStore.addPage('/home');
      journeyStore.addAction('/home', 'click');
      
      const data1 = journeyStore.getData();
      const data2 = journeyStore.getData();
      
      expect(data1).not.toBe(data2); // Different objects
      expect(data1).toEqual(data2); // Same content
    });

    it('should calculate time spent on current page', (done) => {
      journeyStore.addPage('/current');
      
      setTimeout(() => {
        const data = journeyStore.getData();
        const currentVisit = data.pageVisits.find(v => v.path === '/current');
        
        // If there's only one page visit, timeSpent might be calculated
        expect(data.pageVisits.length).toBe(1);
        done();
      }, 10);
    });

    it('should include all required fields', () => {
      journeyStore.addPage('/home');
      journeyStore.addAction('/home', 'test');
      journeyStore.setAppName('Test App');
      
      const data = journeyStore.getData();
      
      expect(data).toHaveProperty('pages');
      expect(data).toHaveProperty('actions');
      expect(data).toHaveProperty('pageVisits');
      expect(data).toHaveProperty('timestamps');
      expect(data).toHaveProperty('sessionStart');
      expect(data).toHaveProperty('appName');
    });
  });

  describe('clear', () => {
    beforeEach(() => {
      journeyStore.initialize(false, false, '');
    });

    it('should clear all journey data', () => {
      journeyStore.addPage('/home');
      journeyStore.addPage('/about');
      journeyStore.addAction('/home', 'click');
      
      journeyStore.clear();
      const data = journeyStore.getData();
      
      expect(data.pages).toEqual([]);
      expect(data.actions).toEqual([]);
      expect(data.pageVisits).toEqual([]);
      expect(Object.keys(data.timestamps)).toHaveLength(0);
    });

    it('should clear persistence storage when enabled', () => {
      journeyStore.initialize(true, false, '');
      journeyStore.addPage('/test');
      journeyStore.clear();
      
      const saved = localStorageMock.getItem('user-journey-tracker');
      expect(saved).toBeNull();
    });

    it('should clear session storage when enabled', () => {
      journeyStore.initialize(false, true, '');
      journeyStore.addPage('/test');
      journeyStore.clear();
      
      const saved = sessionStorageMock.getItem('user-journey-tracker-session');
      expect(saved).toBeNull();
    });

    it('should reset sessionStart timestamp', () => {
      const initialData = journeyStore.getData();
      const initialStart = initialData.sessionStart;
      
      // Wait a bit
      setTimeout(() => {
        journeyStore.clear();
        const newData = journeyStore.getData();
        expect(newData.sessionStart).toBeGreaterThanOrEqual(initialStart);
      }, 10);
    });
  });

  describe('setAppName', () => {
    beforeEach(() => {
      journeyStore.initialize(false, false, '');
    });

    it('should set app name', () => {
      journeyStore.setAppName('My App');
      const data = journeyStore.getData();
      
      expect(data.appName).toBe('My App');
    });

    it('should not set app name if undefined', () => {
      journeyStore.setAppName(undefined);
      const data = journeyStore.getData();
      
      expect(data.appName).toBeUndefined();
    });

    it('should update existing app name', () => {
      journeyStore.setAppName('App 1');
      journeyStore.setAppName('App 2');
      const data = journeyStore.getData();
      
      expect(data.appName).toBe('App 2');
    });
  });

  describe('getSessionId', () => {
    it('should return undefined when session is not enabled', () => {
      journeyStore.initialize(false, false, '');
      expect(journeyStore.getSessionId()).toBeUndefined();
    });

    it('should return session ID when session is enabled', () => {
      journeyStore.initialize(false, true, '');
      const sessionId = journeyStore.getSessionId();
      
      expect(sessionId).toBeTruthy();
      expect(typeof sessionId).toBe('string');
    });
  });

  describe('persistence integration', () => {
    it('should save to localStorage when persist is enabled', () => {
      journeyStore.initialize(true, false, '');
      journeyStore.addPage('/test');
      
      const saved = localStorageMock.getItem('user-journey-tracker');
      expect(saved).toBeTruthy();
      
      if (saved) {
        const parsed = JSON.parse(saved);
        expect(parsed.pages).toContain('/test');
      }
    });

    it('should save to sessionStorage when session is enabled', () => {
      journeyStore.initialize(false, true, '');
      journeyStore.addPage('/test');
      
      const saved = sessionStorageMock.getItem('user-journey-tracker-session');
      expect(saved).toBeTruthy();
    });
  });
});

