import { describe, it, expect } from 'vitest';
import { generateRouteManifestFromFiles } from '../src/scanner.js';

describe('Scanner Layout Chain', () => {
    it('should correctly assign layoutIds from parents to nested pages', () => {
        const files = [
            { path: 'd:/app/layout.tsx', isLayout: true, isApi: false },
            { path: 'd:/app/about/layout.tsx', isLayout: true, isApi: false },
            { path: 'd:/app/about/page.tsx', isLayout: false, isApi: false },
            { path: 'd:/app/page.tsx', isLayout: false, isApi: false },
        ];

        // Pass fake extensions and appDir just to resolve things
        const manifest = generateRouteManifestFromFiles(files, {
            appDir: 'd:/app',
            extensions: ['.tsx']
        });

        const aboutPage = manifest.pages.find(p => p.path === '/about');
        expect(aboutPage).toBeDefined();
        // Should have both layouts: the root one and the nested one
        expect(aboutPage?.layoutIds).toHaveLength(2);
        expect(aboutPage?.layoutIds).toEqual(['layout', 'about/layout']);

        const homePage = manifest.pages.find(p => p.path === '/');
        expect(homePage).toBeDefined();
        expect(homePage?.layoutIds).toHaveLength(1);
        expect(homePage?.layoutIds).toEqual(['layout']);
    });
});
