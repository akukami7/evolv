import type { EvolvPlugin, RequestContext } from '@evolv/core';
export type MiddlewareNext = () => Promise<Response>;
export type Middleware = (req: Request, ctx: RequestContext, next: MiddlewareNext) => Promise<Response>;
export declare function redirect(url: string, status?: number): Response;
export declare function rewrite(url: string): Response;
export declare function compose(req: Request, ctx: RequestContext, plugins: EvolvPlugin[], middlewares: Middleware[], routeHandler: MiddlewareNext): Promise<Response>;
//# sourceMappingURL=middleware.d.ts.map