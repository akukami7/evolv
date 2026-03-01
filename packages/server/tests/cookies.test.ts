import { describe, it, expect } from 'vitest';
import { parseCookies, serializeCookie, cookies, sign, verify } from '../src/cookies.js';
import { NodeAdapter } from '../src/adapters.js';

describe('parseCookies', () => {
    it('parses empty header', () => {
        const result = parseCookies(null);
        expect(result.size).toBe(0);
    });

    it('parses single cookie', () => {
        const result = parseCookies('name=value');
        expect(result.get('name')).toBe('value');
    });

    it('parses multiple cookies', () => {
        const result = parseCookies('a=1; b=2; c=hello%20world');
        expect(result.get('a')).toBe('1');
        expect(result.get('b')).toBe('2');
        expect(result.get('c')).toBe('hello world');
    });

    it('handles whitespace', () => {
        const result = parseCookies('  foo  =  bar  ;  baz  =  qux  ');
        expect(result.get('foo')).toBe('bar');
        expect(result.get('baz')).toBe('qux');
    });
});

describe('serializeCookie', () => {
    it('serializes basic cookie', () => {
        expect(serializeCookie('name', 'value')).toBe('name=value');
    });

    it('serializes with all options', () => {
        const result = serializeCookie('session', 'abc123', {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/',
            domain: 'example.com',
            maxAge: 3600,
        });
        expect(result).toContain('session=abc123');
        expect(result).toContain('HttpOnly');
        expect(result).toContain('Secure');
        expect(result).toContain('SameSite=Strict');
        expect(result).toContain('Path=/');
        expect(result).toContain('Domain=example.com');
        expect(result).toContain('Max-Age=3600');
    });

    it('encodes special characters', () => {
        const result = serializeCookie('key', 'val=ue;test');
        expect(result).toContain('val%3Due%3Btest');
    });
});

describe('cookies API', () => {
    it('reads from request headers', () => {
        const req = new Request('http://localhost/', {
            headers: { Cookie: 'token=abc123; theme=dark' },
        });
        const api = cookies(req);
        expect(api.get('token')).toBe('abc123');
        expect(api.get('theme')).toBe('dark');
    });

    it('set overrides parsed value', () => {
        const req = new Request('http://localhost/', {
            headers: { Cookie: 'name=old' },
        });
        const api = cookies(req);
        api.set('name', 'new');
        expect(api.get('name')).toBe('new');
    });

    it('commit adds Set-Cookie headers', () => {
        const req = new Request('http://localhost/');
        const api = cookies(req);
        api.set('a', '1', { httpOnly: true });
        api.set('b', '2', { path: '/' });
        const res = api.commit(new Response('ok'));
        const setCookies = res.headers.getSetCookie();
        expect(setCookies.length).toBe(2);
    });

    it('delete sets maxAge=0', () => {
        const req = new Request('http://localhost/');
        const api = cookies(req);
        api.delete('token');
        const res = api.commit(new Response('ok'));
        const setCookies = res.headers.getSetCookie();
        expect(setCookies[0]).toContain('Max-Age=0');
    });
});

describe('signed cookies', () => {
    const crypto = NodeAdapter.crypto;
    const secret = 'test-secret-key';

    it('sign produces value.signature format', async () => {
        const signed = await sign('hello', secret, crypto);
        expect(signed).toContain('.');
        const parts = signed.split('.');
        expect(parts[0]).toBe('hello');
        expect(parts[1].length).toBeGreaterThan(0);
    });

    it('verify returns true for valid signature', async () => {
        const signed = await sign('test-data', secret, crypto);
        const valid = await verify(signed, secret, crypto);
        expect(valid).toBe(true);
    });

    it('verify returns false for tampered data', async () => {
        const signed = await sign('test-data', secret, crypto);
        const tampered = signed.replace('test-data', 'hacked');
        const valid = await verify(tampered, secret, crypto);
        expect(valid).toBe(false);
    });

    it('verify returns false for wrong secret', async () => {
        const signed = await sign('test-data', secret, crypto);
        const valid = await verify(signed, 'wrong-secret', crypto);
        expect(valid).toBe(false);
    });

    it('verify returns false for no dot', async () => {
        const valid = await verify('nodothere', secret, crypto);
        expect(valid).toBe(false);
    });
});
