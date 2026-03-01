import { defineConfig } from '@evolv/core';
import type { Middleware } from '@evolv/server';
import { requireAuth } from '@evolv/server';

const addHeaderPlugin = {
    name: 'add-header-plugin',
    onResponse: (res: Response) => {
        const newHeaders = new Headers(res.headers);
        newHeaders.set('x-powered-by', 'evolv');
        return new Response(res.body, {
            status: res.status,
            statusText: res.statusText,
            headers: newHeaders,
        });
    }
};

const loggingMiddleware: Middleware = async (req, ctx, next) => {
    const start = Date.now();
    const res = await next();
    console.log(`[${req.method}] ${new URL(req.url).pathname} - ${res.status} (${Date.now() - start}ms)`);
    return res;
};

const securityHeadersMiddleware: Middleware = async (req, ctx, next) => {
    const res = await next();
    const newHeaders = new Headers(res.headers);
    newHeaders.set('X-Content-Type-Options', 'nosniff');
    return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers: newHeaders,
    });
};

// Protect /profile with requireAuth — redirects to /login if no session
const profileAuth: Middleware = async (req, ctx, next) => {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/profile')) {
        return requireAuth({ loginUrl: '/login' })(req, ctx, next);
    }
    return next();
};

export default defineConfig({
    adapter: '@evolv/react',
    runtime: 'node',
    plugins: [addHeaderPlugin],
    middleware: [loggingMiddleware, securityHeadersMiddleware, profileAuth],
});
