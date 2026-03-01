import { createContext, useContext } from 'react';
/**
 * React context carrying the island collector during SSR.
 * On the client this context is not provided — islands hydrate independently.
 */
export const IslandCollectorContext = createContext(null);
/**
 * Hook used internally by island wrappers to register themselves during SSR.
 */
export function useIslandCollector() {
    return useContext(IslandCollectorContext);
}
/**
 * Register an island definition in the current SSR render context.
 */
export function registerIsland(registry, def) {
    if (registry) {
        registry.islands.push(def);
    }
}
