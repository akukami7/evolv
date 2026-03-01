import { session } from '@evolv/server';
import type { RequestContext } from '@evolv/core';

export async function POST(request: Request): Promise<Response> {
    const formData = await request.formData();
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;

    if (!username || !password) {
        return new Response(JSON.stringify({ error: 'Username and password are required' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    // Simple demo auth — accept any username with password "evolv"
    if (password !== 'evolv') {
        return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    const ctx: RequestContext = {
        url: new URL(request.url),
        params: {},
        manifest: { pages: [], apis: [], layouts: [], version: '1', timestamp: Date.now() },
        env: typeof process !== 'undefined' ? process.env : {},
        crypto: (await import('@evolv/server')).NodeAdapter.crypto,
    };

    const sess = await session(request, ctx);
    sess.set('user', { name: username, loggedInAt: new Date().toISOString() });

    let res = new Response(null, {
        status: 302,
        headers: { Location: '/profile' },
    });
    res = await sess.commit(res);
    return res;
}
