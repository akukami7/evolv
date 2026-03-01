/**
 * Hydration strategy for an island
 */
export type HydrateStrategy = 'load' | 'idle' | 'visible' | {
    media: string;
};
/**
 * Island definition — describes a single interactive island on the page
 */
export interface IslandDefinition {
    /** Stable unique id for this island instance */
    id: string;
    /** Stable import specifier (file path or module id) */
    moduleId: string;
    /** Export name from the module ('default' or named) */
    exportName: string;
    /** JSON-serializable props to pass to the component */
    props: unknown;
    /** When to hydrate this island */
    hydrate: HydrateStrategy;
    /** DOM id of the container element wrapping the island */
    boundaryId: string;
}
/**
 * Registry of all islands collected during SSR
 */
export interface IslandRegistry {
    islands: IslandDefinition[];
}
/**
 * Create an empty island registry
 */
export declare function createIslandRegistry(): IslandRegistry;
/**
 * Serialize an island registry into a safe JSON string for embedding in HTML.
 * Escapes `</script>` and `<!--` sequences to prevent XSS and parser breakage.
 */
export declare const MAX_ISLANDS = 100;
export declare function serializeIslands(registry: IslandRegistry): string;
/**
 * Island hydrator interface — implemented by UI adapters
 */
export interface IslandHydrator {
    /**
     * Hydrate a single island inside its boundary element
     */
    hydrateIsland(boundary: Element, mod: unknown, exportName: string, props: unknown): void;
}
//# sourceMappingURL=islands.d.ts.map