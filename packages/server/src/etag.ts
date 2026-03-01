export function generateETag(body: string | Uint8Array): string {
    let str = '';
    if (typeof body === 'string') {
        str = body;
    } else {
        str = new TextDecoder().decode(body);
    }

    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }

    const len = typeof body === 'string' ? new TextEncoder().encode(body).length : body.length;
    return 'W/"' + len.toString(16) + '-' + (hash >>> 0).toString(16) + '"';
}

export function handleETag(req: Request, res: Response, body?: string | Uint8Array): Response | null {
    if (!body) return null;

    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('text/html') && !ct.includes('application/json')) {
        return null;
    }

    const etag = generateETag(body);
    const ifNoneMatch = req.headers.get('if-none-match');

    if (ifNoneMatch === etag) {
        const headers = new Headers(res.headers);
        headers.set('ETag', etag);
        return new Response(null, {
            status: 304,
            statusText: 'Not Modified',
            headers
        });
    }

    const resHeaders = new Headers(res.headers);
    resHeaders.set('ETag', etag);

    return new Response(body as BodyInit, {
        status: res.status,
        statusText: res.statusText,
        headers: resHeaders
    });
}
