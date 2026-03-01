// Minimal implementation of compression support
// Web standards CompressionStream provides gzip and deflate.
// Node's zlib can handle brotli, but for edge compatibility we use CompressionStream where possible.
// If zlib is native, we can try importing it dynamically for brotli on Node, but for MVP we use Web APIs.

export const MIN_COMPRESS_SIZE = 1024;

export async function applyCompression(res: Response, req: Request): Promise<Response> {
    const encodings = req.headers.get('accept-encoding') || '';
    if (!encodings) return res;

    // Don't compress if already encoded
    if (res.headers.has('Content-Encoding')) return res;

    // Don't compress empty or HEAD
    if (req.method === 'HEAD' || res.status === 204 || res.status === 304) return res;

    // Determine size
    const contentLength = res.headers.get('content-length');
    if (contentLength && parseInt(contentLength, 10) < MIN_COMPRESS_SIZE) {
        return res;
    }

    // Determine best encoding
    let format: 'gzip' | 'deflate' | 'br' | null = null;
    if (encodings.includes('br')) format = 'br';
    else if (encodings.includes('gzip')) format = 'gzip';
    else if (encodings.includes('deflate')) format = 'deflate';

    if (!format) return res;

    const originalBody = res.body;
    if (!originalBody) return res;

    const headers = new Headers(res.headers);
    headers.set('Vary', 'Accept-Encoding');

    // Use CompressionStream for gzip/deflate if available globally (Edge, Node 18+)
    if (format === 'gzip' || format === 'deflate') {
        if (typeof CompressionStream !== 'undefined') {
            headers.set('Content-Encoding', format);
            headers.delete('Content-Length');
            const stream = new CompressionStream(format);
            return new Response(originalBody.pipeThrough(stream as any), {
                status: res.status,
                statusText: res.statusText,
                headers
            });
        }
    }

    // Node fallback for brotli and missing stream
    if (typeof process !== 'undefined' && process.versions?.node) {
        try {
            const zlib = await import('node:zlib');

            let compressor;
            if (format === 'br') {
                compressor = zlib.createBrotliCompress();
                headers.set('Content-Encoding', 'br');
            } else if (format === 'gzip') {
                compressor = zlib.createGzip();
                headers.set('Content-Encoding', 'gzip');
            } else {
                compressor = zlib.createDeflate();
                headers.set('Content-Encoding', 'deflate');
            }

            headers.delete('Content-Length');

            // Convert Web Stream to Node Stream, pipe to compressor, convert back
            const { Readable } = await import('node:stream');
            const nodeStream = Readable.fromWeb(originalBody as any);
            const compressedNodeStream = nodeStream.pipe(compressor);

            return new Response(Readable.toWeb(compressedNodeStream) as any, {
                status: res.status,
                statusText: res.statusText,
                headers
            });
        } catch (e) {
            // Fallback safely to uncompressed
            return res;
        }
    }

    return res;
}
