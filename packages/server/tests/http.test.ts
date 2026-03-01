import { describe, test, expect } from 'vitest';
import { applyCompression } from '../src/compression.js';
import { generateETag, handleETag } from '../src/etag.js';
import { cacheHeaders, applyCacheHeaders } from '../src/cache-headers.js';

describe('HTTP Utilities', () => {
    describe('applyCompression', () => {
        test('does not compress if accept-encoding is missing', async () => {
            const req = new Request('http://localhost/', { headers: {} });
            const res = new Response('Hello World', { headers: { 'content-length': '2000' } });
            const result = await applyCompression(res, req);
            expect(result.headers.has('Content-Encoding')).toBe(false);
        });

        test('does not compress small bodies', async () => {
            const req = new Request('http://localhost/', { headers: { 'accept-encoding': 'gzip' } });
            const res = new Response('Small Body', { headers: { 'content-length': '10' } });
            const result = await applyCompression(res, req);
            expect(result.headers.has('Content-Encoding')).toBe(false);
        });
    });

    describe('ETag implementation', () => {
        test('generates stable etag for same string', () => {
            const tag1 = generateETag('Hello World');
            const tag2 = generateETag('Hello World');
            expect(tag1).toBe(tag2);
            expect(tag1.startsWith('W/"')).toBe(true);
        });

        test('responds 304 if etag matches', () => {
            const body = 'Hello ETag Stream';
            const etag = generateETag(body);

            const req = new Request('http://localhost/', { headers: { 'if-none-match': etag } });
            const res = new Response('Hello ETag Stream', { headers: { 'content-type': 'text/html' } });

            const result = handleETag(req, res, body);
            expect(result).not.toBeNull();
            expect(result!.status).toBe(304);
            expect(result!.headers.get('ETag')).toBe(etag);
        });
    });

    describe('Cache Headers Presets', () => {
        test('html default preset', () => {
            const headers = cacheHeaders({ type: 'html' });
            expect(headers).toContain('private');
            expect(headers).toContain('no-cache');
        });

        test('SSG preset', () => {
            const res = new Response('html');
            const cached = applyCacheHeaders(res, { type: 'data', revalidate: 0 });
            expect(cached.headers.get('Cache-Control')).toContain('max-age=0, must-revalidate');
        });

        test('ISR preset', () => {
            const res = new Response('html');
            const cached = applyCacheHeaders(res, { type: 'data', revalidate: 60 });
            expect(cached.headers.get('Cache-Control')).toContain('s-maxage=60');
        });

        test('Asset preset', () => {
            const headers = cacheHeaders({ type: 'asset' });
            expect(headers).toContain('immutable');
        });
    });
});
