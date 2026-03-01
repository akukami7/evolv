import { describe, test, expect, vi } from 'vitest';
import { EdgeAdapter, createEdgeHandler } from '../src/adapters/edge.js';

describe('EdgeAdapter', () => {
    test('adapter properties', () => {
        expect(EdgeAdapter.name).toBe('edge');
        expect(EdgeAdapter.getEnv()).toBeTypeOf('object');
    });

    test('crypto provider signature generation using subtle crypto', async () => {
        const importKeySpy = vi.spyOn(crypto.subtle, 'importKey').mockResolvedValue('mock-key' as any);
        const signSpy = vi.spyOn(crypto.subtle, 'sign').mockResolvedValue(new ArrayBuffer(32) as any);

        const result = await EdgeAdapter.crypto.hmacSHA256('data', 'secret');
        expect(result).toBeInstanceOf(Uint8Array);
    });

    test('createEdgeHandler wrapper', async () => {
        const handler = createEdgeHandler({ pages: [] }, { port: 3000 });
        expect(handler).toBeInstanceOf(Function);
    });
});
