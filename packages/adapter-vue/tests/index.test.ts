import { describe, test, expect } from 'vitest';
import { createServerRenderer } from '../src/server.js';
import { createClientHydrator } from '../src/client.js';

describe('Vue Adapter', () => {
    test('SSR returns HTML', async () => {
        const renderer = createServerRenderer();
        const MockComponent = {
            template: '<div>Hello Vue!</div>'
        };

        const result = await renderer.render!(MockComponent, {});
        expect(typeof result).toBe('string');
        expect(result as string).toContain('Hello Vue!');
    });

    test('Client Hydration exposes island hydrator', () => {
        const hydrator: any = createClientHydrator();
        expect(typeof hydrator.hydrateIsland).toBe('function');
    });
});
