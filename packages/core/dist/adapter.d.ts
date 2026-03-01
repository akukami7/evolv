import type { RouteContext } from './context.js';
import type { PageRoute, RouteManifest } from './types.js';
import type { IslandHydrator } from './islands.js';
/**
 * Server-side render result
 */
export interface ServerRenderResult {
    /** HTML string or stream */
    html: string | ReadableStream<string>;
    /** HTTP status code */
    status: number;
    /** Response headers */
    headers: Headers;
    /** Preload data for hydration */
    data: unknown;
    /** Links to preload */
    links?: Array<{
        rel: string;
        href: string;
        as?: string;
    }>;
}
/**
 * Server renderer interface - implemented by UI adapters
 */
export interface ServerRenderer {
    /**
     * Render a page on the server
     */
    render(optsOrElement: {
        route: PageRoute;
        component: unknown;
        layouts?: {
            component: unknown;
            props: unknown;
        }[];
        meta?: {
            title?: string;
            description?: string;
            [key: string]: unknown;
        };
        context: RouteContext;
        manifest: RouteManifest;
    } | unknown, ctx?: unknown): Promise<ServerRenderResult | ReadableStream | string> | ServerRenderResult | ReadableStream | string;
}
/**
 * Client hydration interface - implemented by UI adapters
 */
export interface ClientHydrator {
    /**
     * Hydrate a server-rendered page on the client
     */
    hydrate(opts: {
        route: PageRoute;
        component: unknown;
        context: RouteContext;
        container: Element | Document;
    }): Promise<void> | void;
    /**
     * Render a page on the client (SPA navigation)
     */
    render(opts: {
        route: PageRoute;
        component: unknown;
        context: RouteContext;
        container: Element | Document;
    }): Promise<void> | void;
    /** Hydrate a specific island container */
    hydrateIsland?(boundary: Element, mod: unknown, exportName: string, props: unknown): void | Promise<void>;
    /** Hydrate a full root container */
    hydrateRoot?(container: Element | Document, mod: unknown, props: unknown): void | Promise<void>;
}
/**
 * Adapter factory interface
 */
export interface Adapter {
    readonly name: string;
    readonly version: string;
    /**
     * Create server-side renderer
     */
    createServerRenderer(): ServerRenderer;
    /**
     * Create client-side hydrator
     */
    createClientHydrator(): ClientHydrator;
    /**
     * Transform component for server build
     */
    transformForServer?(code: string, id: string): string;
    /**
     * Transform component for client build
     */
    transformForClient?(code: string, id: string): string;
    /**
     * Create island hydrator for partial hydration
     */
    createIslandHydrator?(): IslandHydrator;
}
/**
 * Adapter configuration
 */
export interface AdapterConfig {
    /** Adapter package name */
    package: string;
    /** Adapter-specific options */
    options?: Record<string, unknown>;
}
/**
 * Build manifest for the adapter
 */
export interface BuildManifest {
    /** Entry points */
    entries: {
        server: string;
        client: string;
    };
    /** Generated chunks */
    chunks: Array<{
        file: string;
        imports: string[];
        css?: string[];
    }>;
    /** Static assets */
    assets: string[];
}
//# sourceMappingURL=adapter.d.ts.map