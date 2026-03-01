import { createHmac } from 'node:crypto';
export const EVOLV_ACTION_SECRET = process.env.EVOLV_ACTION_SECRET || 'evolv_default_action_secret';
export class ActionRegistry {
    routes = new Map();
    initFromManifest(manifest) {
        for (const page of manifest.pages) {
            this.routes.set(generateActionId(page.filePath, 'action'), page.filePath);
        }
        for (const layout of manifest.layouts) {
            this.routes.set(generateActionId(layout.filePath, 'action'), layout.filePath);
        }
    }
    getFilePath(id) {
        return this.routes.get(id);
    }
}
export function generateActionId(filePath, exportName = 'action') {
    return createHmac('sha256', 'action_id_salt')
        .update(`${filePath}::${exportName}`)
        .digest('hex')
        .slice(0, 16);
}
export async function signActionToken(actionId, expiresAt, secret) {
    const payload = `${actionId}:${expiresAt}`;
    const signature = createHmac('sha256', secret).update(payload).digest('hex');
    return `${payload}.${signature}`;
}
export async function verifyActionToken(token, actionId, secret) {
    if (!token)
        return false;
    const parts = token.split('.');
    if (parts.length !== 2)
        return false;
    const [payload, signature] = parts;
    const [tokenId, expiresAtStr] = payload.split(':');
    if (tokenId !== actionId)
        return false;
    const expiresAt = parseInt(expiresAtStr, 10);
    if (Date.now() > expiresAt)
        return false;
    const expectedSignature = createHmac('sha256', secret).update(payload).digest('hex');
    return signature === expectedSignature;
}
