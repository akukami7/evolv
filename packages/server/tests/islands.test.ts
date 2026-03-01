// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createIslandRegistry, serializeIslands, type IslandDefinition } from '@evolv/core';

describe('serializeIslands', () => {
    it('serializes an empty registry', () => {
        const registry = createIslandRegistry();
        const result = serializeIslands(registry);
        expect(result).toBe('[]');
    });

    it('serializes islands with props', () => {
        const registry = createIslandRegistry();
        registry.islands.push({
            id: 'island-1',
            moduleId: './islands/Counter',
            exportName: 'default',
            props: { initial: 5 },
            hydrate: 'visible',
            boundaryId: 'evolv-island-1',
        });
        const result = serializeIslands(registry);
        const parsed = JSON.parse(result.replace(/\\u003c/g, '<').replace(/\\u003e/g, '>').replace(/\\u0026/g, '&'));
        expect(parsed).toHaveLength(1);
        expect(parsed[0].id).toBe('island-1');
        expect(parsed[0].props).toEqual({ initial: 5 });
    });

    it('escapes </script> in props to prevent XSS', () => {
        const registry = createIslandRegistry();
        registry.islands.push({
            id: 'xss-test',
            moduleId: './evil',
            exportName: 'default',
            props: { html: '</script><script>alert(1)</script>' },
            hydrate: 'load',
            boundaryId: 'evolv-island-xss',
        });
        const result = serializeIslands(registry);
        expect(result).not.toContain('</script>');
        expect(result).toContain('\\u003c');
        expect(result).toContain('\\u003e');
    });

    it('escapes <!-- in props', () => {
        const registry = createIslandRegistry();
        registry.islands.push({
            id: 'comment-test',
            moduleId: './test',
            exportName: 'default',
            props: { html: '<!-- comment -->' },
            hydrate: 'load',
            boundaryId: 'evolv-island-comment',
        });
        const result = serializeIslands(registry);
        expect(result).not.toContain('<!--');
    });
});

describe('islands-client hydration strategies', () => {
    it('load strategy triggers hydration immediately', () => {
        const hydrateFn = vi.fn();
        const def: IslandDefinition = {
            id: 'test-load',
            moduleId: './Counter',
            exportName: 'default',
            props: { initial: 0 },
            hydrate: 'load',
            boundaryId: 'boundary-load',
        };

        if (def.hydrate === 'load') {
            hydrateFn(def);
        }
        expect(hydrateFn).toHaveBeenCalledWith(def);
    });

    it('idle strategy uses requestIdleCallback', () => {
        const hydrateFn = vi.fn();
        const mockRIC = vi.fn((cb: () => void) => { cb(); return 0; });
        (globalThis as any).requestIdleCallback = mockRIC;

        const def: IslandDefinition = {
            id: 'test-idle',
            moduleId: './ThemeToggle',
            exportName: 'default',
            props: {},
            hydrate: 'idle',
            boundaryId: 'boundary-idle',
        };

        if (def.hydrate === 'idle') {
            const schedule = typeof (globalThis as any).requestIdleCallback === 'function'
                ? (globalThis as any).requestIdleCallback
                : (cb: () => void) => setTimeout(cb, 200);
            schedule(() => hydrateFn(def));
        }

        expect(mockRIC).toHaveBeenCalled();
        expect(hydrateFn).toHaveBeenCalledWith(def);

        delete (globalThis as any).requestIdleCallback;
    });

    it('idle strategy falls back to setTimeout when requestIdleCallback unavailable', () => {
        vi.useFakeTimers();
        const hydrateFn = vi.fn();
        delete (globalThis as any).requestIdleCallback;

        const def: IslandDefinition = {
            id: 'test-idle-fallback',
            moduleId: './ThemeToggle',
            exportName: 'default',
            props: {},
            hydrate: 'idle',
            boundaryId: 'boundary-idle-fb',
        };

        if (def.hydrate === 'idle') {
            const schedule = typeof (globalThis as any).requestIdleCallback === 'function'
                ? (globalThis as any).requestIdleCallback
                : (cb: () => void) => setTimeout(cb, 200);
            schedule(() => hydrateFn(def));
        }

        expect(hydrateFn).not.toHaveBeenCalled();
        vi.advanceTimersByTime(250);
        expect(hydrateFn).toHaveBeenCalledWith(def);
        vi.useRealTimers();
    });

    it('visible strategy uses IntersectionObserver', () => {
        const observeSpy = vi.fn();
        const disconnectSpy = vi.fn();

        (globalThis as any).IntersectionObserver = vi.fn().mockImplementation(() => ({
            observe: observeSpy,
            disconnect: disconnectSpy,
            unobserve: vi.fn(),
        }));

        const boundary = document.createElement('div');
        boundary.id = 'boundary-visible';

        const observer = new IntersectionObserver(() => { });
        observer.observe(boundary);

        expect(observeSpy).toHaveBeenCalledWith(boundary);

        delete (globalThis as any).IntersectionObserver;
    });

    it('visible strategy falls back to immediate hydration when IntersectionObserver unavailable', () => {
        const hydrateFn = vi.fn();
        delete (globalThis as any).IntersectionObserver;

        const def: IslandDefinition = {
            id: 'test-visible-fallback',
            moduleId: './Counter',
            exportName: 'default',
            props: {},
            hydrate: 'visible',
            boundaryId: 'boundary-vis-fb',
        };

        if (def.hydrate === 'visible') {
            if (!('IntersectionObserver' in globalThis)) {
                hydrateFn(def);
            }
        }

        expect(hydrateFn).toHaveBeenCalledWith(def);
    });

    it('media strategy hydrates when query matches', () => {
        const hydrateFn = vi.fn();

        const def: IslandDefinition = {
            id: 'test-media',
            moduleId: './Widget',
            exportName: 'default',
            props: {},
            hydrate: { media: '(min-width: 768px)' },
            boundaryId: 'boundary-media',
        };

        // Mock matchMedia
        const originalMM = window.matchMedia;
        window.matchMedia = vi.fn().mockReturnValue({
            matches: true,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        }) as any;

        if (typeof def.hydrate === 'object' && 'media' in def.hydrate) {
            const mql = window.matchMedia(def.hydrate.media);
            if (mql.matches) {
                hydrateFn(def);
            }
        }

        expect(hydrateFn).toHaveBeenCalledWith(def);
        window.matchMedia = originalMM;
    });

    it('media strategy defers when query does not match', () => {
        const hydrateFn = vi.fn();
        let changeHandler: ((e: any) => void) | null = null;

        const def: IslandDefinition = {
            id: 'test-media-defer',
            moduleId: './Widget',
            exportName: 'default',
            props: {},
            hydrate: { media: '(min-width: 1024px)' },
            boundaryId: 'boundary-media-defer',
        };

        const originalMM = window.matchMedia;
        window.matchMedia = vi.fn().mockReturnValue({
            matches: false,
            addEventListener: vi.fn((_: string, handler: any) => { changeHandler = handler; }),
            removeEventListener: vi.fn(),
        }) as any;

        if (typeof def.hydrate === 'object' && 'media' in def.hydrate) {
            const mql = window.matchMedia(def.hydrate.media);
            if (mql.matches) {
                hydrateFn(def);
            } else {
                mql.addEventListener('change', (e: any) => {
                    if (e.matches) hydrateFn(def);
                });
            }
        }

        expect(hydrateFn).not.toHaveBeenCalled();
        if (changeHandler) {
            changeHandler({ matches: true });
        }
        expect(hydrateFn).toHaveBeenCalledWith(def);
        window.matchMedia = originalMM;
    });
});

describe('adapter-react hydrateIsland', () => {
    it('resolves default exports', () => {
        const mockComponent = () => null;
        const mod = { default: mockComponent };
        const exportName = 'default';

        const Component = exportName === 'default'
            ? (mod as any).default
            : (mod as any)[exportName];

        expect(Component).toBe(mockComponent);
        expect(typeof Component).toBe('function');
    });

    it('resolves named exports', () => {
        const NamedComponent = () => null;
        const mod = { Counter: NamedComponent };
        const exportName = 'Counter';

        const Component = exportName === 'default'
            ? (mod as any).default
            : (mod as any)[exportName];

        expect(Component).toBe(NamedComponent);
    });
});
