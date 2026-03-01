import { describe, it, expect, vi } from 'vitest';
import { compose, redirect, rewrite, type Middleware } from '../src/middleware.js';
import type { EvolvPlugin, RequestContext } from '@evolv/core';

describe('Middleware Pipeline', () => {
    const mockCtx = {} as RequestContext;

    it('should execute middlewares in order', async () => {
        const order: number[] = [];

        const m1: Middleware = async (req, ctx, next) => {
            order.push(1);
            const res = await next();
            order.push(4);
            return res;
        };

        const m2: Middleware = async (req, ctx, next) => {
            order.push(2);
            const res = await next();
            order.push(3);
            return res;
        };

        const handler = async () => new Response('ok');

        await compose(new Request('http://localhost/'), mockCtx, [], [m1, m2], handler);

        expect(order).toEqual([1, 2, 3, 4]);
    });

    it('plugins.onRequest should short-circuit the pipeline', async () => {
        const m1: Middleware = async (req, ctx, next) => {
            throw new Error('Should not be called');
        };

        const plugin: EvolvPlugin = {
            name: 'short-circuit',
            onRequest: () => new Response('plugin-response')
        };

        const handler = async () => { throw new Error('Should not be called'); };

        const res = await compose(new Request('http://localhost/'), mockCtx, [plugin], [m1], handler);
        expect(await res.text()).toBe('plugin-response');
    });

    it('rewrite helper should return correct header', () => {
        const res = rewrite('/new-path');
        expect(res.headers.get('x-evolv-rewrite')).toBe('/new-path');
    });

    it('redirect helper should return correct status and location', () => {
        const res = redirect('/new-path', 301);
        expect(res.status).toBe(301);
        expect(res.headers.get('location')).toBe('/new-path');
    });
});
