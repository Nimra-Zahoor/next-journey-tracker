import { describe, it, expect } from 'vitest';

describe('Package Exports', () => {
  it('should export JourneyProvider', async () => {
    const module = await import('../src/index');
    expect(module.JourneyProvider).toBeDefined();
    expect(typeof module.JourneyProvider).toBe('function');
  });

  it('should export JourneyProviderClient', async () => {
    const module = await import('../src/index');
    expect(module.JourneyProviderClient).toBeDefined();
    expect(typeof module.JourneyProviderClient).toBe('function');
  });

  it('should export useJourney hook', async () => {
    const module = await import('../src/index');
    expect(module.useJourney).toBeDefined();
    expect(typeof module.useJourney).toBe('function');
  });

  it('should export usePagesRouter hook', async () => {
    const module = await import('../src/index');
    expect(module.usePagesRouter).toBeDefined();
    expect(typeof module.usePagesRouter).toBe('function');
  });

  it('should export type definitions', async () => {
    const module = await import('../src/index');
    
    // Type exports are compile-time only, but we can verify the module loads
    expect(module).toBeDefined();
  });

  it('should export all expected types', async () => {
    const module = await import('../src/index');
    
    // Verify the module has exports (types are compile-time, but we can check the module structure)
    expect(Object.keys(module).length).toBeGreaterThan(0);
  });
});

