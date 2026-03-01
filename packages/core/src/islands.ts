/**
 * Hydration strategy for an island
 */
export type HydrateStrategy =
    | 'load'
    | 'idle'
    | 'visible'
    | { media: string };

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
export function createIslandRegistry(): IslandRegistry {
    return { islands: [] };
}

/**
 * Serialize an island registry into a safe JSON string for embedding in HTML.
 * Escapes `</script>` and `<!--` sequences to prevent XSS and parser breakage.
 */
export const MAX_ISLANDS = 100;

export function serializeIslands(registry: IslandRegistry): string {
    if (registry.islands.length > MAX_ISLANDS) {
        if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
            console.warn(`[evolv] Warning: Too many islands (${registry.islands.length}) registered on this page. Maximum recommended is ${MAX_ISLANDS}. Performance impact expected.`);
        }
    }

    const json = JSON.stringify(registry.islands);
    return json
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
}

/**
 * Island hydrator interface — implemented by UI adapters
 */
export interface IslandHydrator {
    /**
     * Hydrate a single island inside its boundary element
     */
    hydrateIsland(
        boundary: Element,
        mod: unknown,
        exportName: string,
        props: unknown,
    ): void;
}
