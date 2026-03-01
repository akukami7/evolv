import { describe, it, expect } from 'vitest';
import { generateRouteManifestFromFiles, type ScanOptions } from '../src/scanner.js';

const defaultOptions: ScanOptions = {
  appDir: '/app',
  extensions: ['.tsx', '.ts', '.jsx', '.js'],
};

describe('Route Manifest Generator', () => {
  describe('Basic routing', () => {
    it('should map root page', () => {
      const files = [
        { path: '/app/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages).toHaveLength(1);
      expect(manifest.pages[0].path).toBe('/');
      expect(manifest.pages[0].id).toBe('page');
    });

    it('should map nested pages', () => {
      const files = [
        { path: '/app/about/page.tsx', isLayout: false, isApi: false },
        { path: '/app/blog/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages).toHaveLength(2);
      expect(manifest.pages[0].path).toBe('/about');
      expect(manifest.pages[1].path).toBe('/blog');
    });

    it('should map deeply nested pages', () => {
      const files = [
        { path: '/app/dashboard/settings/profile/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages).toHaveLength(1);
      expect(manifest.pages[0].path).toBe('/dashboard/settings/profile');
    });
  });

  describe('Dynamic segments', () => {
    it('should map [id] to :id', () => {
      const files = [
        { path: '/app/blog/[slug]/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages[0].path).toBe('/blog/:slug');
      expect(manifest.pages[0].params).toHaveLength(1);
      expect(manifest.pages[0].params[0].name).toBe('slug');
      expect(manifest.pages[0].params[0].rest).toBe(false);
      expect(manifest.pages[0].params[0].optional).toBe(false);
    });

    it('should map [...slug] catch-all', () => {
      const files = [
        { path: '/app/docs/[...slug]/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages[0].path).toBe('/docs/*slug');
      expect(manifest.pages[0].params).toHaveLength(1);
      expect(manifest.pages[0].params[0].name).toBe('slug');
      expect(manifest.pages[0].params[0].rest).toBe(true);
      expect(manifest.pages[0].params[0].optional).toBe(false);
    });

    it('should map [[...slug]] optional catch-all', () => {
      const files = [
        { path: '/app/[[...path]]/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages[0].path).toBe('/*path');
      expect(manifest.pages[0].params).toHaveLength(1);
      expect(manifest.pages[0].params[0].name).toBe('path');
      expect(manifest.pages[0].params[0].rest).toBe(true);
      expect(manifest.pages[0].params[0].optional).toBe(true);
    });

    it('should handle multiple dynamic segments', () => {
      const files = [
        { path: '/app/[org]/[repo]/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages[0].path).toBe('/:org/:repo');
      expect(manifest.pages[0].params).toHaveLength(2);
      expect(manifest.pages[0].params[0].name).toBe('org');
      expect(manifest.pages[0].params[1].name).toBe('repo');
    });
  });

  describe('API routes', () => {
    it('should map API route from directory pattern', () => {
      const files = [
        { path: '/app/api/hello/page.ts', isLayout: false, isApi: true },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.apis).toHaveLength(1);
      expect(manifest.apis[0].path).toBe('/api/hello');
    });

    it('should map API route from file pattern', () => {
      const files = [
        { path: '/app/api/hello.ts', isLayout: false, isApi: true },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.apis).toHaveLength(1);
      expect(manifest.apis[0].path).toBe('/api/hello');
    });

    it('should map nested API routes', () => {
      const files = [
        { path: '/app/api/users/[id]/posts.ts', isLayout: false, isApi: true },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.apis).toHaveLength(1);
      expect(manifest.apis[0].path).toBe('/api/users/:id/posts');
    });
  });

  describe('Layouts', () => {
    it('should identify layout files', () => {
      const files = [
        { path: '/app/layout.tsx', isLayout: true, isApi: false },
        { path: '/app/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.layouts).toHaveLength(1);
      expect(manifest.layouts[0].id).toBe('layout');
      expect(manifest.pages[0].layoutIds).toContain('layout');
    });

    it('should handle nested layouts', () => {
      const files = [
        { path: '/app/layout.tsx', isLayout: true, isApi: false },
        { path: '/app/dashboard/layout.tsx', isLayout: true, isApi: false },
        { path: '/app/dashboard/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.layouts).toHaveLength(2);
      expect(manifest.pages[0].layoutIds).toHaveLength(2);
    });
  });

  describe('Route specificity sorting', () => {
    it('should sort static routes before dynamic', () => {
      const files = [
        { path: '/app/blog/[slug]/page.tsx', isLayout: false, isApi: false },
        { path: '/app/blog/page.tsx', isLayout: false, isApi: false },
        { path: '/app/[...catchall]/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages[0].path).toBe('/blog');
      expect(manifest.pages[1].path).toBe('/blog/:slug');
      expect(manifest.pages[2].path).toBe('/*catchall');
    });

    it('should sort catch-all last', () => {
      const files = [
        { path: '/app/[...rest]/page.tsx', isLayout: false, isApi: false },
        { path: '/app/[id]/page.tsx', isLayout: false, isApi: false },
        { path: '/app/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages[0].path).toBe('/');
      expect(manifest.pages[1].path).toBe('/:id');
      expect(manifest.pages[2].path).toBe('/*rest');
    });
  });

  describe('Edge cases', () => {
    it('should handle index route in subdirectory', () => {
      const files = [
        { path: '/app/docs/page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages[0].path).toBe('/docs');
    });

    it('should handle Windows paths', () => {
      const files = [
        { path: '\\app\\about\\page.tsx', isLayout: false, isApi: false },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.pages[0].path).toBe('/about');
    });

    it('should include all HTTP methods for API routes', () => {
      const files = [
        { path: '/app/api/test.ts', isLayout: false, isApi: true },
      ];

      const manifest = generateRouteManifestFromFiles(files, defaultOptions);

      expect(manifest.apis[0].methods).toEqual([
        'GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'
      ]);
    });
  });
});
