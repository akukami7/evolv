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
    hydrate: string | {
        media: string;
    };
    boundaryId: string;
}
declare function loadIslandRegistry(): IslandDef[];
declare function hydrateIsland(def: IslandDef): Promise<void>;
declare function scheduleHydration(def: IslandDef): void;
declare const islands: IslandDef[];
//# sourceMappingURL=islands-client.d.ts.map