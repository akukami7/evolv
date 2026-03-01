import type { RouteManifest } from './types.js';

export interface ManifestContext {
    rootDir: string;
    appDir: string;
}

export interface RequestContext {
    url: URL;
    params: Record<string, string>;
    route?: any; // Reusing any for brevity, typically MatchedRoute
    manifest: RouteManifest;
    env: Record<string, any>;
    crypto: any;
}

export interface BuildContext {
    rootDir: string;
    outDir: string;
    manifest: RouteManifest;
}

export interface ServerContext {
    rootDir: string;
    manifest: RouteManifest;
    runtime: 'node' | 'edge';
}

export interface EvolvPlugin {
    name: string;
    config?: (config: any) => any;
    onManifest?: (manifest: RouteManifest, ctx: ManifestContext) => RouteManifest | Promise<RouteManifest>;
    onRequest?: (req: Request, ctx: RequestContext) => Response | void | Promise<Response | void>;
    onResponse?: (res: Response, ctx: RequestContext) => Response | void | Promise<Response | void>;
    devServer?: (ctx: ServerContext) => void | Promise<void>;
    build?: (ctx: BuildContext) => void | Promise<void>;
    start?: (ctx: ServerContext) => void | Promise<void>;
}
