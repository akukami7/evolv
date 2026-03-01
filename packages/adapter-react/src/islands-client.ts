/**
 * Islands client runtime — reads the island registry from the DOM
 * and hydrates each island according to its strategy.
 *
 * This file is served as /__evolv/islands-client.js
 */

interface IslandDef {
    id: string;
    moduleId: string;
    exportName: string;
    props: unknown;
    hydrate: string | { media: string };
    boundaryId: string;
}

function loadIslandRegistry(): IslandDef[] {
    const el = document.getElementById('__EVOLV_ISLANDS__');
    if (!el || !el.textContent) return [];
    try {
        return JSON.parse(el.textContent) as IslandDef[];
    } catch {
        console.error('[evolv-islands] Failed to parse island registry');
        return [];
    }
}

async function hydrateIsland(def: IslandDef): Promise<void> {
    const boundary = document.getElementById(def.boundaryId);
    if (!boundary) {
        console.warn(`[evolv-islands] Boundary not found: ${def.boundaryId}`);
        return;
    }

    try {
        const mod = await import(def.moduleId);
        // Use the adapter's island hydrator if available, otherwise fall back to React
        const { hydrateRoot } = await import('react-dom/client');
        const { createElement } = await import('react');

        const Component = def.exportName === 'default'
            ? mod.default
            : mod[def.exportName];

        if (typeof Component === 'function') {
            hydrateRoot(boundary, createElement(Component, def.props as any));
        }
    } catch (e) {
        console.error(`[evolv-islands] Failed to hydrate island ${def.id}`, e);
    }
}

function scheduleHydration(def: IslandDef): void {
    const strategy = def.hydrate;

    if (strategy === 'load') {
        hydrateIsland(def);
        return;
    }

    if (strategy === 'idle') {
        const schedule = typeof requestIdleCallback === 'function'
            ? requestIdleCallback
            : (cb: () => void) => setTimeout(cb, 200);
        schedule(() => hydrateIsland(def));
        return;
    }

    if (strategy === 'visible') {
        const boundary = document.getElementById(def.boundaryId);
        if (!boundary) {
            hydrateIsland(def);
            return;
        }

        if (!('IntersectionObserver' in window)) {
            hydrateIsland(def);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        observer.disconnect();
                        hydrateIsland(def);
                        return;
                    }
                }
            },
            { rootMargin: '50px' },
        );
        observer.observe(boundary);
        return;
    }

    // media strategy: { media: string }
    if (typeof strategy === 'object' && 'media' in strategy) {
        const mql = window.matchMedia(strategy.media);
        if (mql.matches) {
            hydrateIsland(def);
        } else {
            const handler = (e: MediaQueryListEvent) => {
                if (e.matches) {
                    mql.removeEventListener('change', handler);
                    hydrateIsland(def);
                }
            };
            mql.addEventListener('change', handler);
        }
        return;
    }

    // media:... string format from data attribute
    if (typeof strategy === 'string' && strategy.startsWith('media:')) {
        const mediaQuery = strategy.slice(6);
        const mql = window.matchMedia(mediaQuery);
        if (mql.matches) {
            hydrateIsland(def);
        } else {
            const handler = (e: MediaQueryListEvent) => {
                if (e.matches) {
                    mql.removeEventListener('change', handler);
                    hydrateIsland(def);
                }
            };
            mql.addEventListener('change', handler);
        }
        return;
    }

    // Fallback: hydrate immediately
    hydrateIsland(def);
}

// Boot
const islands = loadIslandRegistry();
for (const island of islands) {
    scheduleHydration(island);
}
