import { cookies, getSignedCookie, setSignedCookie } from './cookies.js';
export async function session(req, ctx) {
    const secret = ctx.env?.EVOLV_SESSION_SECRET;
    if (!secret) {
        throw new Error("EVOLV_SESSION_SECRET is required to use sessions");
    }
    const api = cookies(req);
    let payload = {};
    const existing = await getSignedCookie(api, 'evolv_session', secret, ctx.crypto);
    if (existing) {
        try {
            payload = JSON.parse(existing);
        }
        catch {
            // ignore invalid json payload
        }
    }
    let modified = false;
    return {
        get(key) {
            return payload[key];
        },
        set(key, value) {
            payload[key] = value;
            modified = true;
        },
        unset(key) {
            delete payload[key];
            modified = true;
        },
        async commit(res) {
            if (modified) {
                const text = JSON.stringify(payload);
                // ~4KB limit, base64url + hmac adds overhead, checking raw text roughly
                if (text.length > 4000) {
                    throw new Error("Session payload size limit exceeded (maximum 4000 bytes)");
                }
                await setSignedCookie(api, 'evolv_session', text, secret, ctx.crypto, {
                    httpOnly: true,
                    secure: req.url.startsWith('https:'),
                    sameSite: 'lax',
                    path: '/'
                });
            }
            return api.commit(res);
        }
    };
}
