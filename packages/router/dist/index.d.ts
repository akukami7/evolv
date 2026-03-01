import type { RouteManifest, PageRoute, ApiRoute, LayoutRoute, MatchedRoute } from '@evolv/core';
export interface Router {
    match(pathname: string): MatchedRoute;
    getPageRoutes(): PageRoute[];
    getApiRoutes(): ApiRoute[];
    getLayoutRoutes(): LayoutRoute[];
}
export interface RouterOptions {
    appDir: string;
    extensions: string[];
}
export declare function createRouter(manifest: RouteManifest): Router;
export declare function generateRouteManifest(files: Array<{
    path: string;
    isLayout: boolean;
    isApi: boolean;
}>, options: RouterOptions): RouteManifest;
//# sourceMappingURL=index.d.ts.map