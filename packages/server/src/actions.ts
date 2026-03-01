import { createHmac } from 'node:crypto';


export const EVOLV_ACTION_SECRET = process.env.EVOLV_ACTION_SECRET || 'evolv_default_action_secret';

import type { RouteManifest } from '@evolv/core';

export class ActionRegistry {
    private routes = new Map<string, string>();

    initFromManifest(manifest: RouteManifest) {
        for (const page of manifest.pages) {
            this.routes.set(generateActionId(page.filePath, 'action'), page.filePath);
        }
        for (const layout of manifest.layouts) {
            this.routes.set(generateActionId(layout.filePath, 'action'), layout.filePath);
        }
    }

    getFilePath(id: string): string | undefined {
        return this.routes.get(id);
    }
}

export function generateActionId(filePath: string, exportName: string = 'action'): string {
    return createHmac('sha256', 'action_id_salt')
        .update(`${filePath}::${exportName}`)
        .digest('hex')
        .slice(0, 16);
}

export async function signActionToken(actionId: string, expiresAt: number, secret: string): Promise<string> {
    const payload = `${actionId}:${expiresAt}`;
    const signature = createHmac('sha256', secret).update(payload).digest('hex');
    return `${payload}.${signature}`;
}

export async function verifyActionToken(token: string | null | undefined, actionId: string, secret: string): Promise<boolean> {
    if (!token) return false;
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [payload, signature] = parts;
    const [tokenId, expiresAtStr] = payload.split(':');

    if (tokenId !== actionId) return false;

    const expiresAt = parseInt(expiresAtStr, 10);
    if (isNaN(expiresAt) || Date.now() > expiresAt) return false;

    const expectedSignature = createHmac('sha256', secret).update(payload).digest('hex');
    return signature === expectedSignature;
}
