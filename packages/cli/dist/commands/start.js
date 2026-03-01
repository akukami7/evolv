import { createServer } from 'node:http';
import { handleRequest } from '@evolv/server';
import { scanRoutes } from '@evolv/build';
import { createRouter } from '@evolv/router';
import { pathToFileURL } from 'node:url';
import { resolve, join, extname } from 'node:path';
import { readFile } from 'node:fs/promises';
import { createReadStream, statSync } from 'node:fs';
export async function startProductionServer(options) {
    const root = resolve(options.root);
    const configUrl = pathToFileURL(`${root}/evolv.config.js`).href;
    const evolvConfig = await import(configUrl).catch(() => ({ default: {} }));
    const configAdapter = evolvConfig.default?.adapter;
    let adapter;
    if (configAdapter && typeof configAdapter.createServerRenderer === 'function') {
        adapter = configAdapter;
    }
    else {
        const adapterName = configAdapter?.package ?? '@evolv/react';
        const adapterModule = await import(adapterName);
        adapter = adapterModule.default || adapterModule;
    }
    const buildConfig = {
        root,
        appDir: `${root}/app`,
        outDir: `${root}/dist`,
        adapter,
        mode: 'production',
        extensions: ['.tsx', '.ts', '.jsx', '.js'],
    };
    const manifest = await scanRoutes(buildConfig);
    const router = createRouter(manifest);
    const plugins = evolvConfig.default?.plugins || [];
    const middleware = evolvConfig.default?.middleware || [];
    const serverConfig = {
        root,
        env: 'production',
        port: options.port,
        router,
        plugins,
        middleware,
        renderer: adapter.createServerRenderer(),
        moduleLoader: (filePath) => {
            // In production, the filePath in the manifest still refers to the original source file.
            // We need to map it to the compiled .js file in the server outDir.
            // E.g., d:/evolv/examples/basic-react/app/page.tsx -> server/page.js
            const normalizedFile = filePath.replace(/\\/g, '/');
            const normalizedAppDir = buildConfig.appDir.replace(/\\/g, '/');
            const relative = normalizedFile
                .replace(normalizedAppDir, '')
                .replace(/^[/\\]+/, '')
                .replace(/\.[^/.]+$/, '.js');
            const compiledPath = join(buildConfig.outDir, 'server', relative);
            return import(pathToFileURL(compiledPath).href);
        },
    };
    const serverCtx = { root, manifest, runtime: 'node' };
    for (const plugin of plugins) {
        if (plugin.start) {
            await plugin.start(serverCtx);
        }
    }
    const { NodeAdapter } = await import('@evolv/server');
    let clientManifest = null;
    try {
        const manifestPath = join(buildConfig.outDir, 'client', '.vite', 'manifest.json');
        clientManifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    }
    catch (e) {
        // Ignore missing client manifest
    }
    const clientEntry = clientManifest?.['entry.client.tsx']?.file;
    const server = createServer(async (req, res) => {
        const url = req.url ?? '/';
        const serveStaticFile = (filePath) => {
            try {
                const stat = statSync(filePath);
                if (stat.isFile()) {
                    const ext = extname(filePath);
                    const mimeTypes = {
                        '.js': 'application/javascript',
                        '.css': 'text/css',
                        '.html': 'text/html',
                        '.json': 'application/json',
                        '.png': 'image/png',
                        '.jpg': 'image/jpeg',
                        '.jpeg': 'image/jpeg',
                        '.gif': 'image/gif',
                        '.svg': 'image/svg+xml',
                        '.ico': 'image/x-icon',
                        '.woff': 'font/woff',
                        '.woff2': 'font/woff2',
                        '.map': 'application/json',
                    };
                    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
                    createReadStream(filePath).pipe(res);
                    return true;
                }
            }
            catch {
                // Not found
            }
            return false;
        };
        if (url.startsWith('/assets/')) {
            const filePath = join(buildConfig.outDir, 'client', url);
            if (serveStaticFile(filePath))
                return;
        }
        const urlWithoutQuery = url.split('?')[0];
        if (urlWithoutQuery !== '/' && extname(urlWithoutQuery)) {
            const filePath = join(buildConfig.outDir, 'client', urlWithoutQuery);
            if (serveStaticFile(filePath))
                return;
        }
        const request = NodeAdapter.toRequest(req);
        try {
            const response = await handleRequest(request, { config: serverConfig, manifest });
            let text = await response.text();
            // Rewrite the client entry script from dev to prod path if found in manifest
            if (clientEntry && response.headers.get('content-type')?.includes('text/html')) {
                text = text.replace('/app/entry.client.tsx', `/${clientEntry}`);
            }
            const newResponse = new Response(text, {
                status: response.status,
                headers: response.headers
            });
            await NodeAdapter.sendResponse(newResponse, res);
        }
        catch (err) {
            console.error(err);
            res.statusCode = 500;
            res.end('Internal Server Error');
        }
    });
    server.listen(options.port, () => {
        console.log(`\n  Evolv  ➜  http://localhost:${options.port}\n`);
    });
    const connections = new Set();
    server.on('connection', (conn) => {
        connections.add(conn);
        conn.on('close', () => connections.delete(conn));
    });
    let isShuttingDown = false;
    const shutdown = (signal) => async () => {
        if (isShuttingDown)
            return;
        isShuttingDown = true;
        console.log(`\n[evolv] Received ${signal}. Gracefully shutting down...`);
        server.close(() => {
            console.log('[evolv] Server closed.');
            process.exit(0);
        });
        setTimeout(() => {
            console.error('[evolv] Could not close connections in time, forcefully shutting down');
            for (const conn of connections) {
                conn.destroy();
            }
            process.exit(1);
        }, 10000).unref();
    };
    process.once('SIGINT', shutdown('SIGINT'));
    process.once('SIGTERM', shutdown('SIGTERM'));
}
