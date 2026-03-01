export function redirect(url, status = 307) {
    return new Response(null, {
        status,
        headers: { Location: url },
    });
}
export function rewrite(url) {
    return new Response(null, {
        headers: { 'x-evolv-rewrite': url },
    });
}
export async function compose(req, ctx, plugins, middlewares, routeHandler) {
    // 1. Plugins onRequest (pre-middleware)
    for (const plugin of plugins) {
        if (plugin.onRequest) {
            const result = await plugin.onRequest(req, ctx);
            if (result instanceof Response) {
                return result; // Short circuit
            }
        }
    }
    // 2. Middleware chain
    let index = -1;
    const dispatch = async (i) => {
        if (i <= index)
            throw new Error('next() called multiple times');
        index = i;
        let fn = middlewares[i];
        // If we've reached the end of the middlewares, call the final route handler
        if (i === middlewares.length) {
            fn = async (_r, _c, _next) => routeHandler();
        }
        if (!fn) {
            throw new Error('Middleware unexpectedly undefined');
        }
        try {
            let res = await fn(req, ctx, dispatch.bind(null, i + 1));
            // Handle internal rewrite flag
            if (res.headers.has('x-evolv-rewrite')) {
                const rewriteUrl = res.headers.get('x-evolv-rewrite');
                req = new Request(new URL(rewriteUrl, req.url), req);
                ctx.url = new URL(rewriteUrl, req.url);
                // Resend through the remaining chain with NEW request
                // We do this by calling the next middleware (or route handler) with the updated req/ctx
                // Since we are already inside dispatch, we just call dispatch(i+1) again!
                res = await dispatch(i + 1);
            }
            return res;
        }
        catch (err) {
            throw err;
        }
    };
    let response = await dispatch(0);
    // 3. Plugins onResponse (post-middleware)
    for (const plugin of plugins) {
        if (plugin.onResponse) {
            const result = await plugin.onResponse(response, ctx);
            if (result instanceof Response) {
                response = result;
            }
        }
    }
    return response;
}
