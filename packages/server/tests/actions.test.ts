import { expect, test, describe } from 'vitest';
import { signActionToken, verifyActionToken, EVOLV_ACTION_SECRET } from '../src/actions.js';

describe('Action Tokens', () => {
    test('sign and verify valid token', async () => {
        const actionId = 'test-action-id';
        const expiresAt = Date.now() + 60000;

        const token = await signActionToken(actionId, expiresAt, EVOLV_ACTION_SECRET);
        expect(token).toContain('.');

        const isValid = await verifyActionToken(token, actionId, EVOLV_ACTION_SECRET);
        expect(isValid).toBe(true);
    });

    test('reject expired token', async () => {
        const actionId = 'test-action-id';
        const expiresAt = Date.now() - 1000; // Expired 1 second ago

        const token = await signActionToken(actionId, expiresAt, EVOLV_ACTION_SECRET);

        const isValid = await verifyActionToken(token, actionId, EVOLV_ACTION_SECRET);
        expect(isValid).toBe(false);
    });

    test('reject tampered payload', async () => {
        const actionId = 'test-action-id';
        const expiresAt = Date.now() + 60000;

        const token = await signActionToken(actionId, expiresAt, EVOLV_ACTION_SECRET);
        const parts = token.split('.');

        // Tamper with actionId
        const tamperedPayload = `wrong-id:${expiresAt}`;
        const tamperedToken = `${tamperedPayload}.${parts[1]}`;

        const isValid = await verifyActionToken(tamperedToken, 'wrong-id', EVOLV_ACTION_SECRET);
        expect(isValid).toBe(false); // Signature validation will fail
    });
});

import { handleRequest } from '../src/index.js';
import { invalidateCache, getCachedResponse, initCache, regenerateWithLock } from '../src/cache.js';
import { ActionRegistry } from '../src/actions.js';

describe('Server Action Endpoint', () => {
    test('POST /__evolv/action triggers action and returns expected result', async () => {
        // Setup a fake ActionRegistry and ServerContext
        const mockAction = async (input: any, ctx: any) => {
            return { type: 'json', data: { success: true, input } };
        };

        const actionRegistry = new ActionRegistry();
        actionRegistry['routes'].set('fake-action-id', '/fake/path.ts');

        let mockLoaderCalled = false;
        const mockModuleLoader = async (path: string) => {
            mockLoaderCalled = true;
            return { action: mockAction };
        };

        const ctx: any = {
            config: {
                router: { match: () => ({ type: '404' }) },
                moduleLoader: mockModuleLoader,
                env: 'development'
            },
            manifest: { pages: [], layouts: [] },
            actionRegistry
        };

        const token = await signActionToken('fake-action-id', Date.now() + 60000, EVOLV_ACTION_SECRET);

        const req = new Request('http://localhost/__evolv/action', {
            method: 'POST',
            headers: {
                'x-evolv-action-id': 'fake-action-id',
                'x-evolv-action-token': token,
                'x-evolv-action-kind': 'json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ hello: 'world' })
        });

        const res = await handleRequest(req, ctx);

        expect(mockLoaderCalled).toBe(true);
        expect(res.status).toBe(200);
        const json = await res.json();
        expect(json).toEqual({ success: true, input: { hello: 'world' } });
    });
});

describe('Cache Invalidation', () => {
    test('invalidateCache deletes memory cache', async () => {
        initCache({ pages: [{ path: '/test-route', static: true, revalidate: 60 }] }, 'some-dir');

        // forcefully populate for test
        await regenerateWithLock('/test-route', 60, async () => ({ html: 'A', data: 'B' }));

        expect(getCachedResponse('/test-route', 'html').content).toBe('A');

        await invalidateCache('/test-route');

        const { content } = getCachedResponse('/test-route', 'html');
        expect(content).toBeNull();
    });
});
