import type { ActionFunction } from './actions.js';
/**
 * Load context passed to page load functions
 */
export interface LoadContext {
    /** Request object */
    request: Request;
    /** URL being loaded */
    url: URL;
    /** Route parameters */
    params: Record<string, string>;
    /** Query parameters */
    query: URLSearchParams;
    /** Platform-specific context */
    platform?: Record<string, unknown>;
    /** Track a cache tag for the current route */
    trackTag?: (tag: string) => void;
}
/**
 * Context passed to route components
 */
export interface RouteContext {
    /** Data returned from load() function */
    data: unknown;
    /** Route parameters */
    params: Record<string, string>;
    /** Query parameters */
    query: URLSearchParams;
    /** Full URL */
    url: URL;
    /** Action map generated for the route */
    actions?: Record<string, {
        id: string;
        token: string;
    } | {
        id: string;
        token: string;
    }[]>;
}
/**
 * Result from calling a load function
 */
export type LoadResult = {
    type: 'data';
    data: unknown;
    status?: number;
    headers?: HeadersInit;
} | {
    type: 'redirect';
    location: string;
    status?: 301 | 302 | 307 | 308;
} | {
    type: 'error';
    error: Error | string;
    status?: number;
} | {
    type: 'notFound';
};
/**
 * Page module contract
 */
export interface PageModule {
    /** Default export: component constructor/factory */
    default: unknown;
    /** Optional load function for SSR data fetching */
    load?(ctx: LoadContext): Promise<LoadResult> | LoadResult;
    /** Optional action function for mutations */
    action?: ActionFunction;
}
/**
 * API route module contract
 */
export interface ApiModule {
    GET?(req: Request): Promise<Response> | Response;
    POST?(req: Request): Promise<Response> | Response;
    PUT?(req: Request): Promise<Response> | Response;
    PATCH?(req: Request): Promise<Response> | Response;
    DELETE?(req: Request): Promise<Response> | Response;
    HEAD?(req: Request): Promise<Response> | Response;
    OPTIONS?(req: Request): Promise<Response> | Response;
}
/**
 * Layout module contract
 */
export interface LayoutModule {
    default: unknown;
    load?(ctx: LoadContext): Promise<LoadResult> | LoadResult;
    action?: ActionFunction;
}
/**
 * Module loader function type
 */
export type ModuleLoader = (id: string) => Promise<PageModule | ApiModule | LayoutModule>;
//# sourceMappingURL=context.d.ts.map