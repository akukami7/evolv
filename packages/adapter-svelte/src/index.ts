import type { Adapter } from '@evolv/core';
import { createServerRenderer } from './server.js';
import { createClientHydrator } from './client.js';

export const svelteAdapter: Adapter = {
    name: '@evolv/svelte',
    version: '0.1.0',
    createServerRenderer,
    createClientHydrator,
    createIslandHydrator() {
        return {
            hydrateIsland: async (boundary: Element, mod: any, exportName: string, props: unknown) => {
                const Component = exportName === 'default' ? mod.default : mod[exportName];
                new Component({
                    target: boundary,
                    hydrate: true,
                    props: props as Record<string, any>
                });
            }
        };
    }
};
