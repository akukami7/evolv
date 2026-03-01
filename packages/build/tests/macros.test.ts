import { describe, test, expect } from 'vitest';
import { evolvMacros } from '../src/macros.js';

describe('Unified Macros Plugin', () => {
    test('removes defineLoad wrapper', () => {
        const plugin = evolvMacros() as any;
        const code = `
            import { defineLoad } from '@evolv/core';
            export const load = defineLoad(async (ctx) => { return 1; });
        `;
        const res = plugin.transform(code, 'src/page.ts');
        expect(res).not.toBeNull();
        expect(res.code).toContain('export const load = async (ctx) => { return 1; };');
        expect(res.code).not.toContain('defineLoad(');
    });

    test('removes defineAction wrapper', () => {
        const plugin = evolvMacros() as any;
        const code = `
            import { defineAction } from '@evolv/core';
            export const action = defineAction(async (form, ctx) => { return 1; });
        `;
        const res = plugin.transform(code, 'src/page.ts');
        expect(res).not.toBeNull();
        expect(res.code).toContain('export const action = async (form, ctx) => { return 1; };');
        expect(res.code).not.toContain('defineAction(');
    });
});
