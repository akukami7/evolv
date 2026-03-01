import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { getCachedResponse, initCache, invalidateCache, regenerateWithLock } from '../src/cache.js';

describe('ISR Cache TTL Logic', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        invalidateCache('/test');
    });

    it('should invalidate cache when TTL is exceeded', async () => {
        // Fill the cache
        let generateCount = 0;

        await regenerateWithLock('/test', 30, async () => {
            generateCount++;
            return { html: '<h1>Test</h1>', data: '{ "test": 1 }' };
        });

        expect(generateCount).toBe(1);

        // Initial check (not stale)
        const { content: c1, stale: s1 } = getCachedResponse('/test', 'html');
        expect(c1).toBe('<h1>Test</h1>');
        expect(s1).toBe(false);

        // Advance time by 20s (still under 30s TTL)
        vi.advanceTimersByTime(20_000);
        const { stale: s2 } = getCachedResponse('/test', 'html');
        expect(s2).toBe(false);

        // Advance time by 11s (31s total, exceeds 30s TTL)
        vi.advanceTimersByTime(11_000);
        const { stale: s3 } = getCachedResponse('/test', 'html');
        expect(s3).toBe(true);

        // Regenerate should run again because it is stale
        await regenerateWithLock('/test', 30, async () => {
            generateCount++;
            return { html: '<h1>Updated</h1>', data: '{ "test": 2 }' };
        });

        expect(generateCount).toBe(2);
        const { content: c4, stale: s4 } = getCachedResponse('/test', 'html');
        expect(c4).toBe('<h1>Updated</h1>');
        expect(s4).toBe(false);
    });

    it('revalidate endpoint clears cache manually', async () => {
        await regenerateWithLock('/test', 30, async () => {
            return { html: '<h1>Static TTL</h1>', data: '{}' };
        });

        const { content: before } = getCachedResponse('/test', 'html');
        expect(before).toBeTruthy();

        invalidateCache('/test');

        const { content: after } = getCachedResponse('/test', 'html');
        expect(after).toBeNull();
    });
});
