import type { RequestContext } from '@evolv/core';
import type { Middleware } from './middleware.js';

export function generateRequestId(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export interface LogEntry {
    ts: string;
    requestId: string;
    method: string;
    path: string;
    status: number;
    ms: number;
    runtime: string;
}

export function logRequest(entry: LogEntry): void {
    console.log(JSON.stringify(entry));
}

export function observabilityMiddleware(runtime: string = 'node'): Middleware {
    return async (req: Request, ctx: RequestContext, next) => {
        const requestId = generateRequestId();
        (ctx as any).requestId = requestId;
        const start = performance.now();

        try {
            const res = await next();
            const ms = Math.round(performance.now() - start);
            const url = new URL(req.url);

            logRequest({
                ts: new Date().toISOString(),
                requestId,
                method: req.method,
                path: url.pathname,
                status: res.status,
                ms,
                runtime,
            });

            const newHeaders = new Headers(res.headers);
            newHeaders.set('X-Request-Id', requestId);
            newHeaders.set('Server-Timing', `app;dur=${ms}`);

            return new Response(res.body, {
                status: res.status,
                statusText: res.statusText,
                headers: newHeaders,
            });
        } catch (err) {
            const ms = Math.round(performance.now() - start);
            const url = new URL(req.url);

            logRequest({
                ts: new Date().toISOString(),
                requestId,
                method: req.method,
                path: url.pathname,
                status: 500,
                ms,
                runtime,
            });

            throw err;
        }
    };
}

export function errorBoundary(env: 'development' | 'production' = 'production'): Middleware {
    return async (_req: Request, ctx: RequestContext, next) => {
        try {
            return await next();
        } catch (err: any) {
            const requestId = (ctx as any).requestId || 'unknown';
            const message = err?.message || 'Internal Server Error';
            const stack = err?.stack || '';

            if (env === 'development') {
                const html = `<!DOCTYPE html>
<html><head><title>Error</title><style>
body{font-family:monospace;background:#1a1a2e;color:#e0e0e0;padding:2rem}
h1{color:#e74c3c}pre{background:#16213e;padding:1rem;border-radius:8px;overflow-x:auto;white-space:pre-wrap}
.rid{color:#888;font-size:0.9em}
</style></head><body>
<h1>500 — Server Error</h1>
<p class="rid">Request ID: ${requestId}</p>
<h2>${escapeHtml(message)}</h2>
<pre>${escapeHtml(stack)}</pre>
</body></html>`;
                return new Response(html, {
                    status: 500,
                    headers: {
                        'Content-Type': 'text/html; charset=utf-8',
                        'X-Request-Id': requestId,
                    },
                });
            }

            return new Response(
                JSON.stringify({ error: 'Internal Server Error', requestId }),
                {
                    status: 500,
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Request-Id': requestId,
                    },
                }
            );
        }
    };
}

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
