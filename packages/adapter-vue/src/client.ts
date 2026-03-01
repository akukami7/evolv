import type { ClientHydrator, PageRoute, RouteContext } from '@evolv/core';
import { createApp, createSSRApp } from 'vue';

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
            const app = createSSRApp(opts.component, {
                data: opts.context.data,
                params: opts.context.params,
                query: opts.context.query,
            });
            app.provide('actions', opts.context.actions || {});
            app.mount(el);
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
            const app = createApp(opts.component, {
                data: opts.context.data,
                params: opts.context.params,
                query: opts.context.query,
            });
            app.provide('actions', opts.context.actions || {});
            app.mount(el);
        },

        hydrateIsland(boundary: Element, mod: any, exportName: string, props: unknown) {
            const Component = exportName === 'default' ? mod.default : mod[exportName];
            const app = createSSRApp(Component, props as Record<string, any>);
            app.mount(boundary);
        }
    };
}
