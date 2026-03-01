import type { RouteManifest, BuildManifest } from '@evolv/core';
import type { Adapter } from '@evolv/core/adapter';

export { scanRoutes, generateRouteManifestFromFiles, type ScanOptions, type ScannedFile } from './scanner.js';
export { evolvMacros as evolvVitePlugin } from './macros.js';

export interface BuildConfig {
  /** Project root directory */
  root: string;
  /** App directory (default: app/) */
  appDir: string;
  /** Output directory */
  outDir: string;
  /** Adapter for UI framework */
  adapter: Adapter;
  /** Environment */
  mode: 'development' | 'production';
  /** File extensions to scan */
  extensions: string[];
  /** Generate bundle insights report */
  report?: boolean;
}

export interface BuildResult {
  /** Generated route manifest */
  manifest: RouteManifest;
  /** Build manifest */
  build: BuildManifest;
  /** Output files */
  files: string[];
}

export interface BundlerIntegration {
  /** Build for production */
  build(config: BuildConfig): Promise<BuildResult>;
  /** Start dev server with HMR */
  dev(config: BuildConfig): Promise<DevServer>;
}

export interface DevServer {
  /** Server URL */
  url: string;
  /** Stop the server */
  close(): Promise<void>;
  /** HMR websocket port */
  hmrPort?: number;
}

export async function build(config: BuildConfig): Promise<BuildResult> {
  const manifest = await scanRoutes(config);
  const build = await bundle(config, manifest);

  await generateSSG(config, manifest, build);

  const { writeFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const manifestPath = join(config.outDir, 'manifest.json');
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  return {
    manifest,
    build,
    files: [],
  };
}

async function generateSSG(config: BuildConfig, manifest: RouteManifest, build: BuildManifest) {
  const { writeFileSync, mkdirSync } = await import('node:fs');
  const { dirname, join, relative } = await import('node:path');
  const { pathToFileURL } = await import('node:url');

  const serverDir = build.entries.server;
  const renderer = config.adapter.createServerRenderer();

  for (const page of manifest.pages) {
    // Note: Only generate for parameterless routes or catch-alls if needed. For MVP we skip paths with unresolved params unless specifically provided.
    // Evolv doesn't support generateStaticParams yet, so parameterized routes just fail or are skipped for SSG if params are not provided.
    if (page.params && page.params.length > 0) {
      continue;
    }


    let relativePath = relative(config.appDir, page.filePath);
    relativePath = relativePath.replace(/^[\\/]/, '');
    const builtPath = join(serverDir, relativePath.replace(/\.(tsx?|jsx?)$/, '.js'));
    let mod: any;
    try {
      mod = await import(pathToFileURL(builtPath).href);
    } catch (e) {
      console.warn(`[SSG] Failed to import ${builtPath}`, e);
      continue;
    }

    // Check if it's static: force-static or (no load function = auto static)
    const isStatic = mod.dynamic === 'force-static' || (!mod.dynamic && !mod.load);
    if (isStatic) {
      page.static = true;
      if (mod.revalidate) page.revalidate = mod.revalidate;

      const layouts: any[] = [];
      const layoutData: { id: string; props: unknown }[] = [];
      const pageUrl = new URL(`http://localhost${page.path}`);

      for (const lid of page.layoutIds) {
        const lRoute = manifest.layouts.find(l => l.id === lid);
        if (lRoute) {
          let lRel = relative(config.appDir, lRoute.filePath);
          lRel = lRel.replace(/^[\\/]/, '');
          const lBuilt = join(serverDir, lRel.replace(/\.(tsx?|jsx?)$/, '.js'));
          try {
            const lMod = await import(pathToFileURL(lBuilt).href);
            let props = {};
            if (lMod.load) {
              const res = await lMod.load({ url: pageUrl, params: {}, query: new URLSearchParams(), request: new Request(pageUrl), platform: {} });
              if (res.type === 'data') props = res.data;
            }
            layouts.push({ component: lMod.default, props });
            layoutData.push({ id: lid, props });
          } catch { }
        }
      }

      let data = null;
      let meta = mod.meta || {};
      if (mod.load) {
        const res = await mod.load({ url: pageUrl, params: {}, query: new URLSearchParams(), request: new Request(pageUrl), platform: {} });
        if (res.type === 'data') data = res.data;
      }

      const combinedData = { page: data, layouts: layoutData };

      const renderRes = await renderer.render({
        route: page,
        component: mod.default,
        layouts,
        meta,
        context: {
          data: combinedData,
          params: {},
          query: new URLSearchParams(),
          url: pageUrl
        },
        manifest
      });

      // Write HTML
      const renderResAny = renderRes as any;
      const htmlContent = typeof renderResAny.html === 'string' ? renderResAny.html : 'Stream not supported in SSG MVP yet';
      const outputName = page.path === '/' ? 'index' : page.path;
      const htmlPath = join(config.outDir, 'client', 'static', outputName, 'index.html');
      mkdirSync(dirname(htmlPath), { recursive: true });
      writeFileSync(htmlPath, htmlContent);

      // Write JSON
      const jsonPath = join(config.outDir, 'client', 'static', '__evolv/data', outputName + '.json');
      mkdirSync(dirname(jsonPath), { recursive: true });
      writeFileSync(jsonPath, JSON.stringify({ data: combinedData, meta, route: { pageId: page.id, layoutIds: page.layoutIds } }));

      console.log(`[SSG] Prerendered ${page.path}`);
    }
  }
}

async function scanRoutes(config: BuildConfig): Promise<RouteManifest> {
  const { scanRoutes: coreScanRoutes } = await import('./scanner.js');
  return coreScanRoutes({
    appDir: config.appDir,
    extensions: config.extensions,
  });
}



async function discoverFiles(
  dir: string,
  extensions: string[]
): Promise<string[]> {
  const { readdir } = await import('node:fs/promises');
  const { join, extname } = await import('node:path');

  const files: string[] = [];

  async function scan(currentDir: string): Promise<void> {
    const entries = await readdir(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await scan(fullPath);
      } else if (extensions.includes(extname(entry.name))) {
        if (!entry.name.endsWith('.d.ts') && !entry.name.includes('entry.')) {
          files.push(fullPath);
        }
      }
    }
  }

  await scan(dir);
  return files;
}

async function bundle(config: BuildConfig, manifest: RouteManifest): Promise<BuildManifest> {
  const { build: viteBuild } = await import('vite');
  const { routeSplittingPlugin } = await import('./plugins/route-splitting.js');

  const files = await discoverFiles(config.appDir, config.extensions);
  const normalizedAppDir = config.appDir.replace(/\\/g, '/');

  const serverInput: Record<string, string> = {};
  const clientInput: Record<string, string> = {};

  for (const file of files) {
    const normalizedFile = file.replace(/\\/g, '/');
    const name = normalizedFile.replace(normalizedAppDir, '').replace(/^[/\\]+/, '').replace(/\.[^/.]+$/, '');

    if (name.includes('.client')) {
      clientInput[name] = file;
    } else {
      serverInput[name] = file;
    }
  }

  // Client build (assets, CSR hydration if any)
  await viteBuild({
    root: config.root,
    appType: 'custom',
    esbuild: { jsx: 'automatic' },
    publicDir: 'public', // Client gets public assets
    plugins: [
      routeSplittingPlugin(manifest, { outDir: `${config.outDir}`, report: config.report })
    ],
    build: {
      outDir: `${config.outDir}/client`,
      ssrManifest: true,
      emptyOutDir: true,
      rollupOptions: {
        input: Object.keys(clientInput).length > 0 ? clientInput : undefined,
      },
    },
  });

  // Server build (SSR logic)
  await viteBuild({
    root: config.root,
    esbuild: { jsx: 'automatic' },
    publicDir: false, // Server does not need public assets
    build: {
      outDir: `${config.outDir}/server`,
      ssr: true,
      emptyOutDir: true,
      rollupOptions: {
        input: serverInput,
      },
    },
  });

  // Ideally, the build would extract actual chunk references from the generated manifest,
  // but since we're setting up a generic SSR pipeline, we can just return a placeholder or scan outDir.
  return {
    entries: {
      server: `${config.outDir}/server`,
      client: `${config.outDir}/client`,
    },
    chunks: [],
    assets: [],
  };
}
