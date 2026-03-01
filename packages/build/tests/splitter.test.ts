import { describe, it, expect } from 'vitest';
import { routeSplittingPlugin } from '../src/plugins/route-splitting.js';

describe('Route Splitting Plugin', () => {
    it('should resolve virtual route imports correctly', () => {
        const manifest: any = {
            pages: [{ id: 'page-about', path: '/about', filePath: 'about/page.tsx', file: 'about/page.tsx' }],
            layouts: []
        };

        const plugin: any = routeSplittingPlugin(manifest, { outDir: './dist' });

        const virtualId = plugin.resolveId('/__evolv/route?path=/about');
        expect(virtualId).toBe('\0virtual:evolv-route:page-about');
    });

    it('should generate correct load exports', () => {
        const manifest: any = {
            pages: [{ id: 'page-about', path: '/about', filePath: 'about/page.tsx', layoutIds: ['layout-main'] }],
            layouts: [{ id: 'layout-main', filePath: 'layout.tsx' }]
        };

        const plugin: any = routeSplittingPlugin(manifest, { outDir: './dist' });

        const code = plugin.load('\0virtual:evolv-route:page-about');
        expect(code).toContain('export { default as page } from "about/page.tsx"');
        expect(code).toContain('export { default as layout_0 } from "layout.tsx"');
    });
});
