import type { ServerRenderer, PageRoute, RouteContext, RouteManifest } from '@evolv/core';
import { createSSRApp } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { createIslandRegistry, serializeIslands } from '@evolv/core';

export function createServerRenderer(): ServerRenderer {
    return {
        async render(optsOrElement: any): Promise<any> {
            if (optsOrElement && optsOrElement.route) {
                // Render full page structure
                const { route, component, layouts = [], context, manifest, meta } = optsOrElement as {
                    route: PageRoute;
                    component: any;
                    layouts?: any[];
                    context: RouteContext;
                    manifest: RouteManifest;
                    meta?: any;
                };
                const title = meta?.title ?? 'Evolv App';

                // Vue component factory wrapper (since we need to wrap children in Vue 3)
                // With SFC, component and layouts are defining their own slots.
                // For MVP, if there are layouts, we nest them.

                const props = {
                    data: context.data,
                    params: context.params,
                    query: context.query,
                    actions: context.actions
                };

                let rootComponent = component;
                // Simple nested wrapper if layouts exist
                if (layouts.length > 0) {
                    rootComponent = {
                        setup() {
                            return () => {
                                let inner = [() => (component.render ? component.render(props) : null)];
                                for (let i = layouts.length - 1; i >= 0; i--) {
                                    const l = layouts[i];
                                    const child = inner;
                                    inner = [() => (l.component.render ? l.component.render(l.props, { slots: { default: child[0] } }) : null)];
                                }
                                return inner[0]();
                            };
                        }
                    };
                }

                const app = createSSRApp(rootComponent, props);
                const islandRegistry = createIslandRegistry();
                app.provide('islandRegistry', islandRegistry);
                app.provide('actions', context.actions || {});

                const bodyHtml = await renderToString(app);

                // Scripts
                const routeScript = `<script>window.__EVOLV_ROUTE__=${JSON.stringify({ pageId: route.id, layoutIds: route.layoutIds || [] })}</script>`;
                const dataScript = `<script>window.__EVOLV_DATA__=${JSON.stringify(context.data)}</script>`;
                const manifestScript = `<script>window.__EVOLV_MANIFEST__=${JSON.stringify(manifest)}</script>`;
                const actionsScript = `<script>window.__EVOLV_ACTIONS__=${JSON.stringify(context.actions || {})}</script>`;
                const clientEntryScript = `<script type="module" src="/app/entry.client.ts"></script>`;

                let islandsScript = '';
                if (islandRegistry.islands.length > 0) {
                    islandsScript = `<script id="__EVOLV_ISLANDS__" type="application/json">${serializeIslands(islandRegistry)}</script>
<script type="module" src="/__evolv/islands-client.js"></script>`;
                }

                const injectedScripts = `${manifestScript}${routeScript}${dataScript}${actionsScript}${islandsScript}${clientEntryScript}`;
                const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
  </head>
  <body>
    <div id="evolv-root">${bodyHtml}</div>
    ${injectedScripts}
  </body>
</html>`;

                return {
                    html,
                    status: 200,
                    headers: new Headers({ 'Content-Type': 'text/html; charset=utf-8' }),
                    data: context.data,
                };
            } else {
                // Just render generic component
                const app = createSSRApp(optsOrElement as any);
                return await renderToString(app);
            }
        }
    };
}
