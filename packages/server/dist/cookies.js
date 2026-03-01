export function parseCookies(header) {
    const map = new Map();
    if (!header)
        return map;
    const pairs = header.split(';');
    for (const pair of pairs) {
        const idx = pair.indexOf('=');
        if (idx < 0)
            continue;
        const key = pair.slice(0, idx).trim();
        const val = pair.slice(idx + 1).trim();
        map.set(key, decodeURIComponent(val));
    }
    return map;
}
export function serializeCookie(name, value, opts = {}) {
    let str = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
    if (opts.httpOnly)
        str += '; HttpOnly';
    if (opts.secure)
        str += '; Secure';
    if (opts.sameSite)
        str += `; SameSite=${opts.sameSite.charAt(0).toUpperCase() + opts.sameSite.slice(1)}`;
    if (opts.path)
        str += `; Path=${opts.path}`;
    if (opts.domain)
        str += `; Domain=${opts.domain}`;
    if (opts.maxAge !== undefined)
        str += `; Max-Age=${opts.maxAge}`;
    if (opts.expires)
        str += `; Expires=${opts.expires.toUTCString()}`;
    return str;
}
export function cookies(req) {
    const parsed = parseCookies(req.headers.get('cookie'));
    const pending = new Map();
    return {
        get(name) {
            if (pending.has(name)) {
                return pending.get(name)?.value;
            }
            return parsed.get(name);
        },
        set(name, value, opts) {
            pending.set(name, { value, opts });
        },
        delete(name, opts) {
            pending.set(name, { value: '', opts: { ...opts, maxAge: 0, expires: new Date(0) } });
        },
        commit(res) {
            for (const [name, { value, opts }] of pending.entries()) {
                res.headers.append('Set-Cookie', serializeCookie(name, value, opts));
            }
            return res;
        }
    };
}
export async function sign(value, secret, crypto) {
    const hash = await crypto.hmacSHA256(value, secret);
    const signature = btoa(String.fromCharCode(...new Uint8Array(hash)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
    return `${value}.${signature}`;
}
export async function verify(value, secret, crypto) {
    const idx = value.lastIndexOf('.');
    if (idx === -1)
        return false;
    const val = value.slice(0, idx);
    const signature = value.slice(idx + 1);
    const expectedHash = await crypto.hmacSHA256(val, secret);
    const expectedSignature = btoa(String.fromCharCode(...new Uint8Array(expectedHash)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
    return signature === expectedSignature;
}
export async function setSignedCookie(api, name, value, secret, crypto, opts) {
    const signed = await sign(value, secret, crypto);
    api.set(name, signed, opts);
}
export async function getSignedCookie(api, name, secret, crypto) {
    const val = api.get(name);
    if (!val)
        return undefined;
    const isValid = await verify(val, secret, crypto);
    if (!isValid)
        return undefined;
    return val.slice(0, val.lastIndexOf('.'));
}
