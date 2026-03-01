export function createIslandHydrator() {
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
