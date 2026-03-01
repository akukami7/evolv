export const EdgeAdapter = {
    name: 'edge',
    toRequest(req) {
        return req;
    },
    async sendResponse(_res) {
        return Promise.resolve();
    },
    getEnv() {
        return typeof process !== 'undefined' ? process.env : {};
    },
    crypto: {
        async hmacSHA256(data, secret) {
            const encoder = new TextEncoder();
            const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
            const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
            return new Uint8Array(signature);
        }
    },
};
export function createEdgeHandler(manifest, config) {
    return async function fetch(req, _env, _ctx) {
        // Assume handleRequest is dynamically imported or bundled so we don't eagerly load Node deps.
        // Actually, for Edge we can just import the pure logic, but index.js still uses some node stuff right now.
        // For MVP:
        const { handleRequest } = await import('../index.js');
        const serverCtx = {
            config: {
                ...config,
                env: process?.env?.NODE_ENV === 'development' ? 'development' : 'production',
            },
            manifest
        };
        // Inject EdgeAdapter crypto dynamically if we patch index.ts to use ctx.crypto
        return handleRequest(req, serverCtx);
    };
}
