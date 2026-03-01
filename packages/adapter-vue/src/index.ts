import type { Adapter } from '@evolv/core';
import { createServerRenderer } from './server.js';
import { createClientHydrator } from './client.js';

export const vueAdapter: Adapter = {
    name: '@evolv/vue',
    version: '0.1.0',
    createServerRenderer,
    createClientHydrator,
    createIslandHydrator() {
        return {
            hydrateIsland: async (boundary: Element, mod: any, exportName: string, props: unknown) => {
                const { createSSRApp } = await import('vue');
                const Component = exportName === 'default' ? mod.default : mod[exportName];
                const app = createSSRApp(Component, props as Record<string, any>);
                app.mount(boundary);
            }
        };
    }
};
