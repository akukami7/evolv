import type { RequestContext } from '@evolv/core';
import { cookies, getSignedCookie, setSignedCookie } from './cookies.js';

export interface SessionApi {
    get(key: string): any;
    set(key: string, value: any): void;
    unset(key: string): void;
    commit(res: Response): Promise<Response>;
}

export async function session(req: Request, ctx: RequestContext): Promise<SessionApi> {
    const secret = ctx.env?.EVOLV_SESSION_SECRET;
    if (!secret) {
        throw new Error("EVOLV_SESSION_SECRET is required to use sessions");
    }

    const api = cookies(req);
    let payload: Record<string, any> = {};

    const existing = await getSignedCookie(api, 'evolv_session', secret, ctx.crypto);
    if (existing) {
        try {
            payload = JSON.parse(existing);
        } catch {
            // ignore invalid json payload
        }
    }

    let modified = false;

    return {
        get(key: string) {
            return payload[key];
        },
        set(key: string, value: any) {
            payload[key] = value;
            modified = true;
        },
        unset(key: string) {
            delete payload[key];
            modified = true;
        },
        async commit(res: Response) {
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
