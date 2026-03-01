import { describe, test, expect } from 'vitest';
import { createServerRenderer } from '../src/server.js';
import { createClientHydrator } from '../src/client.js';

describe('Svelte Adapter', () => {
    test('SSR returns HTML handling', async () => {
        const renderer = createServerRenderer();
        const MockComponent = {
            render: () => ({ html: '<div>Hello Svelte!</div>', css: { code: '' }, head: '' })
        };

        const result = await renderer.render!(MockComponent, {});
        expect(typeof result).toBe('string');
        expect(result as string).toContain('Hello Svelte!');
    });

    test('Client Hydration exposes island hydrator', () => {
        const hydrator: any = createClientHydrator();
        expect(typeof hydrator.hydrateIsland).toBe('function');
    });
});
