import { describe, it, expect, beforeEach, vi } from 'vitest';
import { isDevelopmentMode } from '../src/utils';

describe('isDevelopmentMode', () => {
  beforeEach(() => {
    // Reset environment
    vi.resetModules();
    delete (global as any).process;
    delete (global as any).window;
  });

  it('should return true when NODE_ENV is development', () => {
    (global as any).process = {
      env: { NODE_ENV: 'development' },
    };
    expect(isDevelopmentMode()).toBe(true);
  });

  it('should return false when NODE_ENV is production', () => {
    (global as any).process = {
      env: { NODE_ENV: 'production' },
    };
    expect(isDevelopmentMode()).toBe(false);
  });

  it('should return true when hostname is localhost', () => {
    (global as any).window = {
      location: { hostname: 'localhost' },
    };
    expect(isDevelopmentMode()).toBe(true);
  });

  it('should return true when hostname is 127.0.0.1', () => {
    (global as any).window = {
      location: { hostname: '127.0.0.1' },
    };
    expect(isDevelopmentMode()).toBe(true);
  });

  it('should return false when hostname is not localhost or 127.0.0.1', () => {
    (global as any).window = {
      location: { hostname: 'example.com' },
    };
    expect(isDevelopmentMode()).toBe(false);
  });

  it('should return false when neither process nor window is defined', () => {
    expect(isDevelopmentMode()).toBe(false);
  });

  it('should prioritize NODE_ENV over hostname', () => {
    (global as any).process = {
      env: { NODE_ENV: 'production' },
    };
    (global as any).window = {
      location: { hostname: 'localhost' },
    };
    expect(isDevelopmentMode()).toBe(false);
  });
});

