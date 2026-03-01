import type { Plugin, ResolvedConfig } from 'vite';
import type { RouteManifest } from '@evolv/core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';

export interface RouteSplittingOptions {
    outDir: string;
    report?: boolean;
}

export function routeSplittingPlugin(manifest: RouteManifest, options: RouteSplittingOptions): Plugin {
    let config: ResolvedConfig;
    const virtualEntryPrefix = '\0virtual:evolv-route:';
    const entryHashToRoute: Record<string, string> = {};

    return {
        name: 'evolv-route-splitting',
        configResolved(resolvedConfig) {
            config = resolvedConfig;
        },
        options(rollupOptions) {
            if (config.command === 'build') {
                const input = typeof rollupOptions.input === 'object' && !Array.isArray(rollupOptions.input)
                    ? { ...rollupOptions.input }
                    : {};

                for (const page of manifest.pages) {
                    const hash = createHash('sha256').update(page.id).digest('hex').slice(0, 8);
                    const entryName = `route_${hash}`;
                    input[entryName] = virtualEntryPrefix + page.id;
                    entryHashToRoute[entryName] = page.path;
                }
                rollupOptions.input = input;
            }
            return rollupOptions;
        },
        resolveId(id) {
            if (id.startsWith(virtualEntryPrefix)) {
                return id;
            }
            if (id.startsWith('/__evolv/route')) {
                const url = new URL(id, 'http://localhost');
                const path = url.searchParams.get('path');
                const route = manifest.pages.find(p => p.path === path);
                if (route) {
                    return virtualEntryPrefix + route.id;
                }
            }
            return null;
        },
        load(id) {
            if (id.startsWith(virtualEntryPrefix)) {
                const routeId = id.slice(virtualEntryPrefix.length);
                const route = manifest.pages.find(p => p.id === routeId);
                if (!route) return null;

                let code = `export { default as page } from "${route.filePath.replace(/\\/g, '/')}";\n`;
                if (route.layoutIds) {
                    route.layoutIds.forEach((layoutId, index) => {
                        const layout = manifest.layouts.find(l => l.id === layoutId);
                        if (layout) {
                            code += `export { default as layout_${index} } from "${layout.filePath.replace(/\\/g, '/')}";\n`;
                        }
                    });
                }
                return code;
            }
            return null;
        },
        generateBundle(_, bundle) {
            if (config.command !== 'build') return;

            const routeChunks: Record<string, { js: string[]; css: string[] }> = {};
            const chunkReport: Record<string, { size: number; routes: string[] }> = {};
            const islandsManifest: Record<string, { js: string[]; css: string[] }> = {};

            for (const [fileName, chunk] of Object.entries(bundle)) {
                if (chunk.type === 'chunk') {
                    chunkReport[fileName] = { size: chunk.code.length, routes: [] };

                    if (chunk.isEntry && entryHashToRoute[chunk.name]) {
                        const routePath = entryHashToRoute[chunk.name];
                        routeChunks[routePath] = { js: [`/${fileName}`], css: [] };
                        chunkReport[fileName].routes.push(routePath);

                        if (chunk.viteMetadata?.importedCss) {
                            for (const css of Array.from(chunk.viteMetadata.importedCss)) {
                                routeChunks[routePath].css.push(`/${css}`);
                            }
                        }
                    } else if (chunk.isDynamicEntry && chunk.facadeModuleId) {
                        // Dynamically imported modules are treated as potential islands
                        const islandId = chunk.name;
                        islandsManifest[islandId] = { js: [`/${fileName}`], css: [] };

                        if (chunk.viteMetadata?.importedCss) {
                            for (const css of Array.from(chunk.viteMetadata.importedCss)) {
                                islandsManifest[islandId].css.push(`/${css}`);
                            }
                        }
                    }
                }
            }

            for (const page of manifest.pages) {
                if (!routeChunks[page.path]) routeChunks[page.path] = { js: [], css: [] };
            }

            mkdirSync(options.outDir, { recursive: true });
            writeFileSync(resolve(options.outDir, 'route-chunks.json'), JSON.stringify(routeChunks, null, 2));
            writeFileSync(resolve(options.outDir, 'islands-manifest.json'), JSON.stringify(islandsManifest, null, 2));

            if (options.report) {
                writeFileSync(resolve(options.outDir, 'bundle-report.json'), JSON.stringify(chunkReport, null, 2));

                const rows = Object.entries(chunkReport)
                    .sort((a, b) => b[1].size - a[1].size)
                    .map(([file, info]) => `<tr><td>${file}</td><td>${(info.size / 1024).toFixed(2)} KB</td><td>${info.routes.join(', ') || 'shared'}</td></tr>`)
                    .join('');

                const html = `<!DOCTYPE html><html><head><title>Bundle Insights</title><style>body{font-family:sans-serif;padding:2rem;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ddd;padding:8px;text-align:left;}th{background-color:#f2f2f2;}</style></head><body><h1>Bundle Insights Report</h1><table><tr><th>Chunk File</th><th>Size</th><th>Routes Using Chunk</th></tr>${rows}</table></body></html>`;

                writeFileSync(resolve(options.outDir, 'bundle-report.html'), html);
                console.log(`\n📊 Bundle report generated at: ${resolve(options.outDir, 'bundle-report.html')}\n`);
            }
        }
    };
}
