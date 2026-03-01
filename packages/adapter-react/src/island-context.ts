import { createContext, useContext } from 'react';
import type { IslandDefinition, IslandRegistry } from '@evolv/core';

/**
 * React context carrying the island collector during SSR.
 * On the client this context is not provided — islands hydrate independently.
 */
export const IslandCollectorContext = createContext<IslandRegistry | null>(null);

/**
 * Hook used internally by island wrappers to register themselves during SSR.
 */
export function useIslandCollector(): IslandRegistry | null {
    return useContext(IslandCollectorContext);
}

/**
 * Register an island definition in the current SSR render context.
 */
export function registerIsland(registry: IslandRegistry | null, def: IslandDefinition): void {
    if (registry) {
        registry.islands.push(def);
    }
}
