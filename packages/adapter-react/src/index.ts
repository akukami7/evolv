import type { Adapter, ServerRenderer, ClientHydrator, ServerRenderResult } from '@evolv/core/adapter';
import type { RouteManifest, PageRoute } from '@evolv/core';
import type { RouteContext } from '@evolv/core';
import type { IslandHydrator } from '@evolv/core';
import { createIslandRegistry, serializeIslands } from '@evolv/core';
import { createElement } from 'react';
import { IslandCollectorContext } from './island-context.js';
import { ActionsContext } from './actions.js';
export { Form, useActionState, useActions } from './actions.js';
export { Defer } from './defer.js';

export const reactAdapter: Adapter = {
  name: '@evolv/react',
  version: '0.1.0',

  createServerRenderer(): ServerRenderer {
    return {
      async render(opts: {
        route: PageRoute;
        component: unknown;
        layouts?: { component: unknown; props: unknown }[];
        meta?: { title?: string; description?: string;[key: string]: unknown };
        context: RouteContext;
        manifest: RouteManifest;
      }): Promise<ServerRenderResult> {
        // Dynamic imports keep node:stream out of client bundles
        const { renderToPipeableStream } = await import('react-dom/server');
        const { Writable } = await import('node:stream');

        const { component, layouts = [], context, meta } = opts;
        const title = (meta?.title as string | undefined) ?? 'Evolv App';

        // Handle nested data correctly. Server passes `{ page: any, layouts: any[] }`.
        // Prior to Layouts, it passed just the data.
        const pageData = (context.data && typeof context.data === 'object' && 'page' in context.data)
          ? (context.data as { page: any }).page
          : context.data;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const pageElement = createElement(component as any, {
          data: pageData,
          params: context.params,
          query: context.query,
        });

        // If no layouts, we'll wrap in evolv-root for partial hydration
        // If there are layouts, we assume they provide the document shell (<html><body>)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let tree: any = pageElement;
        for (let i = layouts.length - 1; i >= 0; i--) {
          const layout = layouts[i];
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          tree = createElement(layout.component as any, layout.props as any, tree);
        }

        if (layouts.length === 0) {
          tree = createElement('div', { id: 'evolv-root' }, tree);
        }

        // Create island registry for this render pass
        const islandRegistry = createIslandRegistry();

        // Wrap tree in island collector context
        tree = createElement(IslandCollectorContext.Provider, { value: islandRegistry }, tree);

        // Wrap tree in actions map context for SSR Form components
        tree = createElement(ActionsContext.Provider, { value: context.actions || {} }, tree);

        // Collect renderToPipeableStream output into a string.
        // onAllReady waits for all Suspense boundaries → complete HTML, no loading holes.
        const bodyHtml = await new Promise<string>((resolve, reject) => {
          const chunks: Buffer[] = [];
          const { pipe } = renderToPipeableStream(tree, {
            onAllReady() {
              const writable = new Writable({
                write(chunk: any, _enc: string, cb: () => void) {
                  chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
                  cb();
                },
                final(cb: () => void) {
                  resolve(Buffer.concat(chunks).toString('utf-8'));
                  cb();
                },
              });
              pipe(writable);
            },
            onError(err) {
              reject(err instanceof Error ? err : new Error(String(err)));
            },
          });
        });

        const routeScript = `<script>window.__EVOLV_ROUTE__=${JSON.stringify({
          pageId: opts.route.id,
          layoutIds: opts.route.layoutIds || []
        })}</script>`;
        const dataScript = `<script>window.__EVOLV_DATA__=${JSON.stringify(context.data)}</script>`;
        const manifestScript = `<script>window.__EVOLV_MANIFEST__=${JSON.stringify(opts.manifest)}</script>`;
        const clientEntryScript = `<script type="module" src="/app/entry.client.tsx"></script>`;

        // Island hydration scripts
        let islandsScript = '';
        if (islandRegistry.islands.length > 0) {
          const serialized = serializeIslands(islandRegistry);
          islandsScript = `<script id="__EVOLV_ISLANDS__" type="application/json">${serialized}</script>`;
          islandsScript += `<script type="module" src="/__evolv/islands-client.js"></script>`;
        }

        const injectedScripts = `${manifestScript}${routeScript}${dataScript}${islandsScript}${clientEntryScript}`;

        let html: string;
        if (layouts.length > 0) {
          // React 18 prepends <!DOCTYPE html> automatically when the root element is <html>.
          // Strip any existing doctype before adding ours to avoid duplication.
          const stripped = bodyHtml.replace(/^<!DOCTYPE html>/i, '');
          html = `<!DOCTYPE html>${stripped.replace('</body>', `${injectedScripts}</body>`)}`;
        } else {
          // No layout — use a minimal fallback shell with meta title
          html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
  </head>
  <body>
    ${bodyHtml}
    ${injectedScripts}
  </body>
</html>`;
        }

        return {
          html,
          status: 200,
          headers: new Headers({ 'Content-Type': 'text/html; charset=utf-8' }),
          data: context.data,
        };
      },
    };
  },

  createClientHydrator(): ClientHydrator {
    return {
      hydrate(opts: {
        route: PageRoute;
        component: unknown;
        context: RouteContext;
        container: Element | Document;
      }): void {
        console.log('[evolv] hydrate', opts.route.id);
      },

      render(opts: {
        route: PageRoute;
        component: unknown;
        context: RouteContext;
        container: Element | Document;
      }): void {
        console.log('[evolv] render', opts.route.id);
      },
    };
  },
  createIslandHydrator(): IslandHydrator {
    return {
      hydrateIsland(
        boundary: Element,
        mod: unknown,
        exportName: string,
        props: unknown,
      ): void {
        import('react-dom/client').then(({ hydrateRoot }) => {
          const Component = exportName === 'default'
            ? (mod as { default: unknown }).default
            : (mod as Record<string, unknown>)[exportName];
          if (typeof Component === 'function') {
            hydrateRoot(boundary, createElement(Component as any, props as any));
          }
        });
      },
    };
  },
};

export default reactAdapter;
