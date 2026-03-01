import type { RequestContext } from '@evolv/core';
import type { Middleware } from './middleware.js';
import { session } from './session.js';
import { redirect } from './middleware.js';

export interface RequireAuthOptions {
    loginUrl?: string;
    sessionKey?: string;
}

export function requireAuth(opts: RequireAuthOptions = {}): Middleware {
    const loginUrl = opts.loginUrl ?? '/login';
    const sessionKey = opts.sessionKey ?? 'user';

    return async (req, ctx, next) => {
        const sess = await session(req, ctx);
        const user = sess.get(sessionKey);
        if (!user) {
            return redirect(loginUrl);
        }
        (ctx as any).user = user;
        return next();
    };
}

export function withUser(ctx: RequestContext): any {
    return (ctx as any).user ?? null;
}
