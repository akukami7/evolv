/**
 * Route parameter definition
 */
export type RouteParam = {
    name: string;
    optional: boolean;
    rest: boolean;
};
/**
 * Route segment: static string or dynamic param
 */
export type RouteSegment = {
    type: 'static';
    value: string;
} | {
    type: 'param';
    param: RouteParam;
};
/**
 * Page route definition
 */
export type PageRoute = {
    type: 'page';
    id: string;
    path: string;
    segments: RouteSegment[];
    params: RouteParam[];
    filePath: string;
    layoutIds: string[];
    static?: boolean;
    revalidate?: number;
};
/**
 * API route definition
 */
export type ApiRoute = {
    type: 'api';
    id: string;
    path: string;
    segments: RouteSegment[];
    params: RouteParam[];
    filePath: string;
    methods: HttpMethod[];
};
/**
 * Layout route definition
 */
export type LayoutRoute = {
    type: 'layout';
    id: string;
    segments: RouteSegment[];
    filePath: string;
    depth: number;
};
/**
 * HTTP methods supported for API routes
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';
/**
 * Complete route manifest generated at build time
 */
export type RouteManifest = {
    pages: PageRoute[];
    apis: ApiRoute[];
    layouts: LayoutRoute[];
    version: string;
    timestamp: number;
};
/**
 * Matched route result
 */
export type MatchedRoute = {
    type: 'page';
    route: PageRoute;
    params: Record<string, string>;
} | {
    type: 'api';
    route: ApiRoute;
    params: Record<string, string>;
} | {
    type: '404';
};
export interface DeferredData<T> {
    id: string;
    promise: Promise<T>;
}
//# sourceMappingURL=types.d.ts.map