import { session, cookies } from '@evolv/server';
import type { RequestContext } from '@evolv/core';

export async function POST(request: Request): Promise<Response> {
    const ctx: RequestContext = {
        url: new URL(request.url),
        params: {},
        manifest: { pages: [], apis: [], layouts: [], version: '1', timestamp: Date.now() },
        env: typeof process !== 'undefined' ? process.env : {},
        crypto: (await import('@evolv/server')).NodeAdapter.crypto,
    };

    const sess = await session(request, ctx);
    sess.unset('user');

    let res = new Response(null, {
        status: 302,
        headers: { Location: '/login' },
    });
    res = await sess.commit(res);

    // Also expire the cookie directly
    const cookieApi = cookies(request);
    cookieApi.delete('evolv_session', { path: '/' });
    res = cookieApi.commit(res);

    return res;
}
