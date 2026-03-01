import type { RouteManifest, ServerRenderer, EvolvPlugin } from '@evolv/core';
import type { Router } from '@evolv/router';
import { type Middleware } from './middleware.js';
import { ActionRegistry } from './actions.js';
export * from './middleware.js';
export * from './adapters.js';
export * from './cookies.js';
export * from './session.js';
export * from './auth.js';
export * from './env.js';
export * from './observability.js';
export * from './utils/getPort.js';
export * from './fetch.js';
export * from './stream.js';
export interface ServerConfig {
    root: string;
    env: 'development' | 'production';
    port?: number;
    host?: string;
    router: Router;
    renderer: ServerRenderer;
    moduleLoader: (filePath: string) => Promise<unknown>;
    plugins?: EvolvPlugin[];
    middleware?: Middleware[];
    crypto?: {
        hmacSHA256(data: string, secret: string): Promise<Uint8Array> | Uint8Array;
    };
}
export interface ServerContext {
    config: ServerConfig;
    manifest: RouteManifest;
    actionRegistry?: ActionRegistry;
}
export declare function handleRequest(request: Request, ctx: ServerContext): Promise<Response>;
export { type ServerConfig as DevServerConfig, handleRequest as devHandleRequest };
export { type ServerConfig as ProdServerConfig, handleRequest as prodHandleRequest };
export { initCache, invalidateCache } from './cache.js';
//# sourceMappingURL=index.d.ts.map