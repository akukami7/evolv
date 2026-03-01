import { describe, it, expect } from 'vitest';
import { session } from '../src/session.js';
import { NodeAdapter } from '../src/adapters.js';
import type { RequestContext } from '@evolv/core';

function makeCtx(secret: string = 'test-session-secret'): RequestContext {
    return {
        url: new URL('http://localhost/'),
        params: {},
        manifest: { pages: [], apis: [], layouts: [], version: '1', timestamp: Date.now() },
        env: { EVOLV_SESSION_SECRET: secret },
        crypto: NodeAdapter.crypto,
    };
}

describe('session', () => {
    it('creates empty session', async () => {
        const req = new Request('http://localhost/');
        const ctx = makeCtx();
        const sess = await session(req, ctx);
        expect(sess.get('user')).toBeUndefined();
    });

    it('set and get', async () => {
        const req = new Request('http://localhost/');
        const ctx = makeCtx();
        const sess = await session(req, ctx);
        sess.set('user', { name: 'alice' });
        expect(sess.get('user')).toEqual({ name: 'alice' });
    });

    it('unset removes key', async () => {
        const req = new Request('http://localhost/');
        const ctx = makeCtx();
        const sess = await session(req, ctx);
        sess.set('key', 'value');
        sess.unset('key');
        expect(sess.get('key')).toBeUndefined();
    });

    it('commit sets evolv_session cookie', async () => {
        const req = new Request('http://localhost/');
        const ctx = makeCtx();
        const sess = await session(req, ctx);
        sess.set('user', 'bob');
        const res = await sess.commit(new Response('ok'));
        const setCookies = res.headers.getSetCookie();
        expect(setCookies.length).toBeGreaterThan(0);
        expect(setCookies[0]).toContain('evolv_session');
        expect(setCookies[0]).toContain('HttpOnly');
    });

    it('throws on size limit exceeded', async () => {
        const req = new Request('http://localhost/');
        const ctx = makeCtx();
        const sess = await session(req, ctx);
        const bigData = 'x'.repeat(5000);
        sess.set('big', bigData);
        await expect(sess.commit(new Response('ok'))).rejects.toThrow('size limit exceeded');
    });

    it('throws without EVOLV_SESSION_SECRET', async () => {
        const req = new Request('http://localhost/');
        const ctx = makeCtx();
        ctx.env = {};
        await expect(session(req, ctx)).rejects.toThrow('EVOLV_SESSION_SECRET');
    });

    it('rotation: changed secret invalidates old session', async () => {
        // Create a session with secret A
        const req1 = new Request('http://localhost/');
        const ctxA = makeCtx('secret-A');
        const sess1 = await session(req1, ctxA);
        sess1.set('user', 'alice');
        const res1 = await sess1.commit(new Response('ok'));
        const cookie = res1.headers.getSetCookie()[0];
        const cookieValue = cookie.split(';')[0].split('=').slice(1).join('=');

        // Try reading with secret B  
        const req2 = new Request('http://localhost/', {
            headers: { Cookie: `evolv_session=${cookieValue}` },
        });
        const ctxB = makeCtx('secret-B');
        const sess2 = await session(req2, ctxB);
        // Old session should be invalid
        expect(sess2.get('user')).toBeUndefined();
    });
});
