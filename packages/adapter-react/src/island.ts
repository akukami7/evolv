import {
    createElement,
    useId,
    type ComponentType,
    type ReactNode,
} from 'react';
import type { HydrateStrategy } from '@evolv/core';
import { useIslandCollector, registerIsland } from './island-context.js';

export interface CreateIslandOptions {
    /** Module specifier for the island component (stable import path) */
    moduleId?: string;
    /** Named export from the module (default: 'default') */
    exportName?: string;
    /** When to hydrate: 'load' | 'idle' | 'visible' | { media: string } */
    hydrate?: HydrateStrategy;
}

/**
 * Create an island component that renders static HTML on the server
 * and hydrates interactively on the client.
 *
 * Usage:
 *   const Counter = createIsland(() => import('../islands/Counter'), { hydrate: 'visible' });
 *   <Counter initial={0} />
 */
export function createIsland<P extends Record<string, unknown>>(
    loader: () => Promise<{ default: ComponentType<P> } | ComponentType<P>>,
    options: CreateIslandOptions = {},
): ComponentType<P> {
    const {
        moduleId = '',
        exportName = 'default',
        hydrate = 'load',
    } = options;

    // Eagerly attempt to resolve the module for SSR (Node will resolve synchronously for bundled code)
    let ResolvedComponent: ComponentType<P> | null = null;
    let resolvePromise: Promise<void> | null = null;

    function ensureLoaded(): Promise<void> {
        if (ResolvedComponent) return Promise.resolve();
        if (!resolvePromise) {
            resolvePromise = loader().then((mod) => {
                ResolvedComponent = (mod && typeof mod === 'object' && 'default' in mod)
                    ? (mod as { default: ComponentType<P> }).default
                    : mod as ComponentType<P>;
            });
        }
        return resolvePromise;
    }

    // For SSR, we need synchronous access. Trigger the load eagerly.
    ensureLoaded();

    function IslandWrapper(props: P): ReactNode {
        const reactId = useId();
        const boundaryId = `evolv-island-${reactId.replace(/:/g, '')}`;
        const registry = useIslandCollector();

        // Register this island into the SSR collector
        registerIsland(registry, {
            id: boundaryId,
            moduleId,
            exportName,
            props: props as unknown,
            hydrate,
            boundaryId,
        });

        // During SSR, render the component statically inside a boundary container
        const inner = ResolvedComponent
            ? createElement(ResolvedComponent, props)
            : null;

        return createElement(
            'div',
            {
                id: boundaryId,
                'data-evolv-island': '',
                'data-island-id': moduleId,
                'data-hydrate': typeof hydrate === 'string' ? hydrate : `media:${hydrate.media}`,
            },
            inner,
        );
    }

    IslandWrapper.displayName = `Island(${moduleId || 'anonymous'})`;
    // Attach loader for client-side usage
    (IslandWrapper as any).__islandLoader = loader;
    (IslandWrapper as any).__islandModuleId = moduleId;

    return IslandWrapper as unknown as ComponentType<P>;
}
