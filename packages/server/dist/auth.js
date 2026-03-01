import { session } from './session.js';
import { redirect } from './middleware.js';
export function requireAuth(opts = {}) {
    const loginUrl = opts.loginUrl ?? '/login';
    const sessionKey = opts.sessionKey ?? 'user';
    return async (req, ctx, next) => {
        const sess = await session(req, ctx);
        const user = sess.get(sessionKey);
        if (!user) {
            return redirect(loginUrl);
        }
        ctx.user = user;
        return next();
    };
}
export function withUser(ctx) {
    return ctx.user ?? null;
}
