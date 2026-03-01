import type { IncomingMessage, ServerResponse } from 'node:http';
import { createHmac } from 'node:crypto';
import type { RuntimeAdapter } from './types.js';

export const NodeAdapter: RuntimeAdapter<IncomingMessage, ServerResponse> = {
    name: 'node',
    toRequest(req: IncomingMessage): Request {
        const protocol = req.headers['x-forwarded-proto'] || 'http';
        const host = req.headers.host || 'localhost';
        const url = new URL(req.url ?? '/', `${protocol}://${host}`);

        const headers = new Headers();
        Object.entries(req.headers).forEach(([k, v]) => {
            if (Array.isArray(v)) {
                v.forEach((val) => headers.append(k, val));
            } else if (v) {
                headers.set(k, v);
            }
        });

        const body = ['GET', 'HEAD'].includes(req.method || 'GET')
            ? undefined
            : new ReadableStream({
                start(controller) {
                    req.on('data', (chunk) => controller.enqueue(chunk));
                    req.on('end', () => controller.close());
                    req.on('error', (err) => controller.error(err));
                },
            });

        return new Request(url.href, {
            method: req.method,
            headers,
            body,
            // @ts-ignore
            duplex: 'half',
        });
    },
    async sendResponse(res: Response, out: ServerResponse): Promise<void> {
        out.statusCode = res.status;
        res.headers.forEach((value, key) => {
            out.setHeader(key, value);
        });

        if (res.body) {
            const reader = res.body.getReader();
            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    out.write(value);
                }
            } finally {
                reader.releaseLock();
            }
        }
        out.end();
    },
    getEnv() {
        return process.env;
    },
    crypto: {
        hmacSHA256(data: string, secret: string): Uint8Array {
            return createHmac('sha256', secret).update(data).digest();
        }
    },
};
