import { createServer as createViteServer } from 'vite';
import { createServer as createHttpServer } from 'node:http';
import { handleRequest } from '@evolv/server';
import { scanRoutes } from '@evolv/build';
import { createRouter } from '@evolv/router';
import { pathToFileURL } from 'node:url';
import { watch } from 'node:fs';
import { resolve } from 'node:path';
export async function startDevServer(options) {
    const root = resolve(options.root);
    const { getAvailablePort } = await import('@evolv/server');
    const preferredPort = options.port ?? 3000;
    const port = await getAvailablePort(preferredPort);
    if (port !== preferredPort) {
        console.log(`\n  ⚠️  Port ${preferredPort} is busy, using ${port}`);
    }
    // Update options so everything down the line uses it
    options.port = port;
    let adapter;
    const buildConfig = {
        root,
        appDir: `${root}/app`,
        outDir: `${root}/dist`,
        adapter: undefined,
        mode: 'development',
        extensions: ['.tsx', '.ts', '.jsx', '.js'],
    };
    const vite = await createViteServer({
        root,
        server: {
            middlewareMode: true,
            port: options.port,
            strictPort: true,
            hmr: {
                port: options.port
            }
        },
        appType: 'custom',
        esbuild: { jsx: 'automatic' },
        resolve: { conditions: ['import', 'browser'] },
    });
    // Load config through Vite's SSR module loader for TypeScript support
    let evolvConfig = { default: {} };
    const tsConfigPath = `${root}/evolv.config.ts`;
    const jsConfigPath = `${root}/evolv.config.js`;
    try {
        const { existsSync } = await import('node:fs');
        if (existsSync(tsConfigPath)) {
            evolvConfig = await vite.ssrLoadModule(tsConfigPath);
        }
        else if (existsSync(jsConfigPath)) {
            evolvConfig = await import(pathToFileURL(jsConfigPath).href);
        }
    }
    catch (e) {
        console.warn('[evolv] Could not load evolv.config:', e);
    }
    const configAdapter = evolvConfig.default?.adapter;
    if (configAdapter && typeof configAdapter.createServerRenderer === 'function') {
        adapter = configAdapter;
    }
    else {
        const adapterName = configAdapter?.package ?? '@evolv/react';
        const adapterModule = await import(adapterName);
        adapter = adapterModule.default || adapterModule;
    }
    buildConfig.adapter = adapter;
    // Mutable manifest + router updated by the file watcher
    let manifest = await scanRoutes(buildConfig);
    let router = createRouter(manifest);
    // Re-scan when any source file in app/ is added, removed, or renamed
    const watcher = watch(buildConfig.appDir, { recursive: true }, async (_event, filename) => {
        if (!filename)
            return;
        const ext = filename.slice(filename.lastIndexOf('.'));
        if (!buildConfig.extensions.includes(ext))
            return;
        try {
            manifest = await scanRoutes(buildConfig);
            router = createRouter(manifest);
            console.log(`  [evolv] routes rescanned (${filename})`);
        }
        catch {
            // ignore transient FS errors during rapid saves
        }
    });
    const renderer = adapter.createServerRenderer();
    // Call devServer plugin hooks
    const plugins = evolvConfig.default?.plugins || [];
    const middleware = evolvConfig.default?.middleware || [];
    const serverCtx = { root, manifest, runtime: 'node' };
    for (const plugin of plugins) {
        if (plugin.devServer) {
            await plugin.devServer(serverCtx);
        }
    }
    // Import locally resolving within the compiled code
    const { NodeAdapter } = await import('@evolv/server');
    const server = createHttpServer((req, res) => {
        vite.middlewares(req, res, async () => {
            try {
                const url = req.originalUrl ?? req.url ?? '/';
                req.url = url; // Ensure normalize
                const request = NodeAdapter.toRequest(req);
                const serverConfig = {
                    root,
                    env: 'development',
                    port: options.port,
                    router,
                    renderer,
                    moduleLoader: (filePath) => vite.ssrLoadModule(filePath),
                    plugins,
                    middleware,
                };
                const response = await handleRequest(request, { config: serverConfig, manifest });
                const contentType = response.headers.get('content-type') ?? '';
                if (contentType.includes('text/html')) {
                    // Vite injecs its HMR client script only into HTML responses
                    let html = await response.text();
                    html = await vite.transformIndexHtml(url, html);
                    const newRes = new Response(html, {
                        status: response.status,
                        headers: response.headers
                    });
                    await NodeAdapter.sendResponse(newRes, res);
                }
                else {
                    await NodeAdapter.sendResponse(response, res);
                }
            }
            catch (err) {
                const e = err instanceof Error ? err : new Error(String(err));
                vite.ssrFixStacktrace(e);
                console.error(e.stack);
                res.statusCode = 500;
                res.setHeader('Content-Type', 'text/plain');
                res.end(e.message);
            }
        });
    });
    server.listen(options.port, options.host, () => {
        console.log(`\n  Evolv  ➜  http://${options.host}:${options.port}\n`);
    });
    const connections = new Set();
    server.on('connection', (conn) => {
        connections.add(conn);
        conn.on('close', () => connections.delete(conn));
    });
    let isShuttingDown = false;
    const cleanup = (signal) => async () => {
        if (isShuttingDown)
            return;
        isShuttingDown = true;
        console.log(`\n[evolv] Received ${signal}. Gracefully shutting down...`);
        watcher.close();
        server.close(() => {
            console.log('[evolv] Server closed.');
        });
        void vite.close();
        setTimeout(() => {
            console.error('[evolv] Could not close connections in time, forcefully shutting down');
            for (const conn of connections) {
                conn.destroy();
            }
            process.exit(1);
        }, 10000).unref();
    };
    process.once('SIGINT', cleanup('SIGINT'));
    process.once('SIGTERM', cleanup('SIGTERM'));
}
