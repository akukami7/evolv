import type { IslandDefinition, IslandRegistry } from '@evolv/core';
/**
 * React context carrying the island collector during SSR.
 * On the client this context is not provided — islands hydrate independently.
 */
export declare const IslandCollectorContext: import("react").Context<IslandRegistry | null>;
/**
 * Hook used internally by island wrappers to register themselves during SSR.
 */
export declare function useIslandCollector(): IslandRegistry | null;
/**
 * Register an island definition in the current SSR render context.
 */
export declare function registerIsland(registry: IslandRegistry | null, def: IslandDefinition): void;
//# sourceMappingURL=island-context.d.ts.map