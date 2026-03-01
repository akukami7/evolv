export function createIslandHydrator() {
    return {
        hydrateIsland: async (boundary: Element, mod: any, exportName: string, props: unknown) => {
            const { createSSRApp } = await import('vue');
            const Component = exportName === 'default' ? mod.default : mod[exportName];
            const app = createSSRApp(Component, props as Record<string, any>);
            app.mount(boundary);
        }
    };
}
