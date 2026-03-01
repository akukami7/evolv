import { describe, it, expect } from 'vitest';
import { requireAuth } from '../src/auth.js';
import { NodeAdapter } from '../src/adapters.js';
import type { RequestContext } from '@evolv/core';

function makeCtx(secret: string = 'test-auth-secret'): RequestContext {
    return {
        url: new URL('http://localhost/profile'),
        params: {},
        manifest: { pages: [], apis: [], layouts: [], version: '1', timestamp: Date.now() },
        env: { EVOLV_SESSION_SECRET: secret },
        crypto: NodeAdapter.crypto,
    };
}

describe('requireAuth', () => {
    it('redirects to /login when no session', async () => {
        const middleware = requireAuth({ loginUrl: '/login' });
        const req = new Request('http://localhost/profile');
        const ctx = makeCtx();
        const next = async () => new Response('protected content');

        const res = await middleware(req, ctx, next);
        expect(res.status).toBe(307);
        expect(res.headers.get('Location')).toBe('/login');
    });

    it('redirects to default /login when no loginUrl specified', async () => {
        const middleware = requireAuth();
        const req = new Request('http://localhost/profile');
        const ctx = makeCtx();
        const next = async () => new Response('protected content');

        const res = await middleware(req, ctx, next);
        expect(res.status).toBe(307);
        expect(res.headers.get('Location')).toBe('/login');
    });

    it('calls next when session has user', async () => {
        // First create a valid session cookie
        const { session } = await import('../src/session.js');
        const setupReq = new Request('http://localhost/');
        const setupCtx = makeCtx();
        const sess = await session(setupReq, setupCtx);
        sess.set('user', { name: 'alice' });
        const setupRes = await sess.commit(new Response('ok'));
        const cookie = setupRes.headers.getSetCookie()[0].split(';')[0];

        // Now test requireAuth with the session cookie
        const middleware = requireAuth({ loginUrl: '/login' });
        const req = new Request('http://localhost/profile', {
            headers: { Cookie: cookie },
        });
        const ctx = makeCtx();
        const next = async () => new Response('protected content');

        const res = await middleware(req, ctx, next);
        expect(res.status).toBe(200);
        const body = await res.text();
        expect(body).toBe('protected content');
    });
});
