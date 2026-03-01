import { describe, test, expect, vi, afterEach } from 'vitest';
import { evolvFetch, invalidateFetchTags, invalidateFetchKey } from '../src/fetch.js';

// Mock global fetch for testing dedupe and cache
const originalFetch = global.fetch;

describe('evolvFetch', () => {
    afterEach(() => {
        global.fetch = originalFetch;
        invalidateFetchTags('test-tag');
    });

    test('deduplicates identical inflight requests', async () => {
        let fetchCallCount = 0;

        global.fetch = vi.fn().mockImplementation(async () => {
            fetchCallCount++;
            await new Promise(r => setTimeout(r, 50));
            return new Response('ok', { status: 200 });
        });

        const ctx = {} as any;

        // Fire 3 simultaneous requests
        const promises = [
            evolvFetch('http://test.local/api', { cache: 'no-store' }, ctx),
            evolvFetch('http://test.local/api', { cache: 'no-store' }, ctx),
            evolvFetch('http://test.local/api', { cache: 'no-store' }, ctx)
        ];

        const [r1, r2, r3] = await Promise.all(promises);

        expect(fetchCallCount).toBe(1); // Dedupe works!

        expect(await r1.text()).toBe('ok');
        expect(await r2.text()).toBe('ok');
        expect(await r3.text()).toBe('ok');
    });

    test('caches responses with force-cache', async () => {
        let fetchCallCount = 0;

        global.fetch = vi.fn().mockImplementation(async () => {
            fetchCallCount++;
            return new Response('cached-data', { status: 200 });
        });

        const ctx = {} as any;

        // 1st request
        const res1 = await evolvFetch('http://test.local/cache', { cache: 'force-cache' }, ctx);
        expect(await res1.text()).toBe('cached-data');
        expect(fetchCallCount).toBe(1);

        // 2nd request (after await, so not inflight dedupe, but actual cache hit)
        const res2 = await evolvFetch('http://test.local/cache', { cache: 'force-cache' }, ctx);
        expect(await res2.text()).toBe('cached-data');
        expect(fetchCallCount).toBe(1); // Didn't hit network!
    });

    test('invalidates cache by tags', async () => {
        let fetchCallCount = 0;

        global.fetch = vi.fn().mockImplementation(async () => {
            fetchCallCount++;
            return new Response('tagged-data', { status: 200 });
        });

        const tags = new Set<string>();
        const ctx: any = { trackTag: (t: string) => tags.add(t) };

        // 1st request -> network
        await evolvFetch('http://test.local/tags', { cache: 'force-cache', tags: ['mytag', 'other'] }, ctx);
        expect(fetchCallCount).toBe(1);
        expect(tags.has('mytag')).toBe(true);
        expect(tags.has('other')).toBe(true);

        // 2nd request -> cache
        await evolvFetch('http://test.local/tags', { cache: 'force-cache' }, ctx);
        expect(fetchCallCount).toBe(1);

        // Invalidate tags
        invalidateFetchTags('mytag');

        // 3rd request -> network again!
        await evolvFetch('http://test.local/tags', { cache: 'force-cache' }, ctx);
        expect(fetchCallCount).toBe(2);
    });
});
