import { type ComponentType } from 'react';
import type { HydrateStrategy } from '@evolv/core';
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
export declare function createIsland<P extends Record<string, unknown>>(loader: () => Promise<{
    default: ComponentType<P>;
} | ComponentType<P>>, options?: CreateIslandOptions): ComponentType<P>;
//# sourceMappingURL=island.d.ts.map