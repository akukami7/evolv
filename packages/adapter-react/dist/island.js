import { createElement, useId, } from 'react';
import { useIslandCollector, registerIsland } from './island-context.js';
/**
 * Create an island component that renders static HTML on the server
 * and hydrates interactively on the client.
 *
 * Usage:
 *   const Counter = createIsland(() => import('../islands/Counter'), { hydrate: 'visible' });
 *   <Counter initial={0} />
 */
export function createIsland(loader, options = {}) {
    const { moduleId = '', exportName = 'default', hydrate = 'load', } = options;
    // Eagerly attempt to resolve the module for SSR (Node will resolve synchronously for bundled code)
    let ResolvedComponent = null;
    let resolvePromise = null;
    function ensureLoaded() {
        if (ResolvedComponent)
            return Promise.resolve();
        if (!resolvePromise) {
            resolvePromise = loader().then((mod) => {
                ResolvedComponent = (mod && typeof mod === 'object' && 'default' in mod)
                    ? mod.default
                    : mod;
            });
        }
        return resolvePromise;
    }
    // For SSR, we need synchronous access. Trigger the load eagerly.
    ensureLoaded();
    function IslandWrapper(props) {
        const reactId = useId();
        const boundaryId = `evolv-island-${reactId.replace(/:/g, '')}`;
        const registry = useIslandCollector();
        // Register this island into the SSR collector
        registerIsland(registry, {
            id: boundaryId,
            moduleId,
            exportName,
            props: props,
            hydrate,
            boundaryId,
        });
        // During SSR, render the component statically inside a boundary container
        const inner = ResolvedComponent
            ? createElement(ResolvedComponent, props)
            : null;
        return createElement('div', {
            id: boundaryId,
            'data-evolv-island': '',
            'data-island-id': moduleId,
            'data-hydrate': typeof hydrate === 'string' ? hydrate : `media:${hydrate.media}`,
        }, inner);
    }
    IslandWrapper.displayName = `Island(${moduleId || 'anonymous'})`;
    // Attach loader for client-side usage
    IslandWrapper.__islandLoader = loader;
    IslandWrapper.__islandModuleId = moduleId;
    return IslandWrapper;
}
