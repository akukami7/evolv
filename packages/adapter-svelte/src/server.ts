import type { ServerRenderer, PageRoute, RouteContext, RouteManifest } from '@evolv/core';
import { createIslandRegistry, serializeIslands } from '@evolv/core';

export function createServerRenderer(): ServerRenderer {
    return {
        async render(optsOrElement: any): Promise<any> {
            if (optsOrElement && optsOrElement.route) {
                const { route, component, context, manifest, meta } = optsOrElement as {
                    route: PageRoute;
                    component: any;
                    layouts?: any[];
                    context: RouteContext;
                    manifest: RouteManifest;
                    meta?: any;
                };
                const title = meta?.title ?? 'Evolv App';

                const props = {
                    data: context.data,
                    params: context.params,
                    query: context.query,
                    actions: context.actions
                };

                // For MVP, render innermost Svelte component directly.
                // Nested layouts in Svelte requires <slot> orchestration which usually involves compiled contexts.
                let bodyHtml = '';
                if (typeof component.render === 'function') {
                    const result = component.render(props);
                    bodyHtml = result.html;
                }

                const islandRegistry = createIslandRegistry();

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
                const Component = optsOrElement as any;
                if (typeof Component.render === 'function') {
                    return Component.render({}).html;
                }
                return '';
            }
        }
    };
}
