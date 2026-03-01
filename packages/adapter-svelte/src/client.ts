import type { ClientHydrator, PageRoute, RouteContext } from '@evolv/core';

export function createClientHydrator(): ClientHydrator {
    return {
        async hydrate(opts: {
            route: PageRoute;
            component: any;
            context: RouteContext;
            container: Element | Document;
        }) {
            const el = opts.container instanceof Document ? opts.container.getElementById('evolv-root') : opts.container;
            if (!el) return;
            new opts.component({
                target: el,
                hydrate: true,
                props: {
                    data: opts.context.data,
                    params: opts.context.params,
                    query: opts.context.query,
                    actions: opts.context.actions,
                }
            });
        },

        async render(opts: {
            route: PageRoute;
            component: any;
            context: RouteContext;
            container: Element | Document;
        }) {
            const el = opts.container instanceof Document ? opts.container.getElementById('evolv-root') : opts.container;
            if (!el) return;
            el.innerHTML = '';
            new opts.component({
                target: el,
                props: {
                    data: opts.context.data,
                    params: opts.context.params,
                    query: opts.context.query,
                    actions: opts.context.actions,
                }
            });
        },

        hydrateIsland(boundary: Element, mod: any, exportName: string, props: unknown) {
            const Component = exportName === 'default' ? mod.default : mod[exportName];
            new Component({
                target: boundary,
                hydrate: true,
                props: props as Record<string, any>
            });
        }
    };
}
