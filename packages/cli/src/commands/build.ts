import { build, type BuildConfig } from '@evolv/build';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export interface BuildOptions {
  outDir: string;
  root: string;
  report?: boolean;
}

export async function buildProduction(options: BuildOptions): Promise<void> {
  const root = resolve(options.root);
  const adapter = await loadAdapter(root);

  const config: BuildConfig = {
    root,
    appDir: `${root}/app`,
    outDir: resolve(root, options.outDir),
    adapter,
    mode: 'production',
    extensions: ['.tsx', '.ts', '.jsx', '.js'],
    report: options.report,
  };

  const result = await build(config);

  // CLI flags: evolv build --json / --debug
  const argv = process.argv.slice(2);
  const json = argv.includes('--json');
  const debug = argv.includes('--debug') || process.env.EVOLV_DEBUG === '1';

  if (json) {
    // Strict JSON output (good for CI / tooling)
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  // Default: short, human-readable summary
  const pages = result?.manifest?.pages?.length ?? 0;
  const apis = result?.manifest?.apis?.length ?? 0;
  const layouts = result?.manifest?.layouts?.length ?? 0;

  console.log(`Build complete: ${pages} page(s), ${apis} api route(s), ${layouts} layout(s).`);

  const client = result?.build?.entries?.client;
  const server = result?.build?.entries?.server;
  if (client || server) {
    const parts = [
      client ? `client=${client}` : null,
      server ? `server=${server}` : null,
    ].filter(Boolean);
    console.log(`Output: ${parts.join(' ')}`);
  }

  if (debug) {
    const version = result?.manifest?.version ?? '?';
    const ts = result?.manifest?.timestamp ?? '?';
    console.log(`[DEBUG] manifest.version=${version} timestamp=${ts}`);

    // If you want: show which SSG routes were prerendered (if your result includes it)
    // console.log('[DEBUG] result:', JSON.stringify(result, null, 2));
  }
}

async function loadAdapter(root: string): Promise<BuildConfig['adapter']> {
  const configUrl = pathToFileURL(`${root}/evolv.config.js`).href;
  try {
    const evolvConfig = await import(configUrl);
    const configAdapter = evolvConfig.default?.adapter;
    if (configAdapter && typeof configAdapter.createServerRenderer === 'function') {
      return configAdapter;
    }
    const adapterName = (configAdapter?.package as string | undefined) ?? '@evolv/react';
    const adapterModule = await import(adapterName);
    return (adapterModule as any).default || adapterModule;
  } catch {
    throw new Error(`No adapter found. Add adapter to ${root}/evolv.config.js`);
  }
}