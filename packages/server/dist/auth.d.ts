import type { RequestContext } from '@evolv/core';
import type { Middleware } from './middleware.js';
export interface RequireAuthOptions {
    loginUrl?: string;
    sessionKey?: string;
}
export declare function requireAuth(opts?: RequireAuthOptions): Middleware;
export declare function withUser(ctx: RequestContext): any;
//# sourceMappingURL=auth.d.ts.map