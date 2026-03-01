import { invalidateCache } from '@evolv/server';

export function GET(req: Request) {
    const url = new URL(req.url);
    const path = url.searchParams.get('path');
    const secret = url.searchParams.get('secret');

    if (secret !== process.env.EVOLV_REVALIDATE_SECRET) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    if (!path) {
        return new Response(JSON.stringify({ error: 'Missing path' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    invalidateCache(path);

    // Trigger background regeneration by fetching the path itself 
    // without awaiting the response to avoid blocking.
    fetch(new URL(path, req.url).href).catch(() => { });

    return new Response(JSON.stringify({ revalidated: true, path }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
    });
}
