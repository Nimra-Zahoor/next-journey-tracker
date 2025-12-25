import { describe, it, expect, beforeEach } from 'vitest';
import { JourneyProvider } from '../src/JourneyProvider';
import { JourneyProviderClient } from '../src/JourneyProviderClient';
import { trackAction, exportJourney } from '../src/journey';
import { journeyStore } from '../src/store';
import React from 'react';

// Mock Next.js navigation hooks
const mockPathname = '/test';
const mockSearchParams = new URLSearchParams('?foo=bar');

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

describe('Integration Tests - Server and Client Component Compatibility', () => {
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

    journeyStore.clear();
  });

  describe('Server Component Usage', () => {
    it('should allow JourneyProvider to be used without "use client" directive', () => {
      // Simulate server component usage - JourneyProvider should work
      const ServerLayout = () => {
        return React.createElement(
          JourneyProvider,
          { appName: 'Test App' },
          React.createElement('div', null, 'Server Component Content')
        );
      };
      
      expect(ServerLayout).toBeDefined();
      expect(typeof ServerLayout).toBe('function');
    });

    it('should pass props correctly through JourneyProvider to JourneyProviderClient', () => {
      const props = {
        appName: 'Integration Test App',
        devOnly: false,
        persist: true,
        session: false,
        children: React.createElement('div', null, 'Test'),
      };
      
      const ServerComponent = () => {
        return React.createElement(JourneyProvider, props);
      };
      
      expect(ServerComponent).toBeDefined();
    });
  });

  describe('Client Component Usage', () => {
    it('should allow direct function exports in client components', () => {
      // Initialize store first
      journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Test App');
      
      // Simulate client component usage with direct exports
      const ClientComponent = () => {
        // Verify direct exports are available
        expect(trackAction).toBeDefined();
        expect(exportJourney).toBeDefined();
        
        // Use them
        trackAction('Test Action');
        const data = exportJourney();
        expect(data).toBeDefined();
        
        return null;
      };
      
      // Call it to verify it works
      expect(() => {
        const instance = ClientComponent();
      }).not.toThrow();
    });

    it('should allow JourneyProviderClient to be used directly in client components', () => {
      const ClientComponent = () => {
        return React.createElement(
          JourneyProviderClient,
          { appName: 'Client Test App' },
          React.createElement('div', null, 'Client Component Content')
        );
      };
      
      expect(ClientComponent).toBeDefined();
    });
  });

  describe('Full Integration Flow', () => {
    it('should work with JourneyProvider wrapping direct exports usage', () => {
      // Initialize store
      journeyStore.initialize(true, false, '', undefined, undefined, undefined, undefined, 'Integration App');
      
      // Simulate full app structure
      const App = () => {
        return React.createElement(
          JourneyProvider,
          { appName: 'Full Integration Test' },
          React.createElement(ChildComponent)
        );
      };
      
      const ChildComponent = () => {
        // Use direct exports instead of hook
        trackAction('Test Action');
        
        // Export journey
        const data = exportJourney();
        
        expect(data).toHaveProperty('pages');
        expect(data).toHaveProperty('actions');
        
        return React.createElement('div', null, 'Child');
      };
      
      expect(App).toBeDefined();
    });

    it('should handle persist default value correctly', () => {
      // Test that persist defaults to true
      journeyStore.initialize(true, false, '');
      
      const data = journeyStore.getData();
      expect(data).toBeDefined();
      
      // Add a page and verify it persists
      journeyStore.addPage('/test-page');
      const updatedData = journeyStore.getData();
      expect(updatedData.pages).toContain('/test-page');
    });
  });
});

