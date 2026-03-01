export interface CacheHeaderOptions {
    type: 'html' | 'data' | 'asset' | 'api';
    revalidate?: number; // for SSG/ISR
}

export function cacheHeaders(options: CacheHeaderOptions): string {
    switch (options.type) {
        case 'html':
            return 'private, no-cache, no-store, must-revalidate';
        case 'data':
            if (options.revalidate === 0) {
                return 'public, max-age=0, must-revalidate'; // SSG
            }
            if (options.revalidate !== undefined && options.revalidate > 0) {
                return 'public, max-age=0, s-maxage=' + options.revalidate; // ISR
            }
            return 'private, no-cache, no-store'; // Default data
        case 'asset':
            return 'public, max-age=31536000, immutable';
        case 'api':
            return 'no-store';
        default:
            return 'no-store';
    }
}

export function applyCacheHeaders(res: Response, options: CacheHeaderOptions): Response {
    const headers = new Headers(res.headers);
    if (!headers.has('Cache-Control')) {
        headers.set('Cache-Control', cacheHeaders(options));
    }
    return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers
    });
}
