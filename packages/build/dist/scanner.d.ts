import type { RouteManifest, RouteSegment, RouteParam } from '@evolv/core';
export interface ScanOptions {
    appDir: string;
    extensions: string[];
}
export interface ScannedFile {
    absolutePath: string;
    relativePath: string;
    type: 'page' | 'api' | 'layout';
    routePath: string;
    segments: RouteSegment[];
    params: RouteParam[];
}
/**
 * Scan app directory and generate route manifest
 */
export declare function scanRoutes(options: ScanOptions): Promise<RouteManifest>;
/**
 * Generate RouteManifest from scanned files (synchronous version for tests)
 */
export declare function generateRouteManifestFromFiles(files: Array<{
    path: string;
    isLayout: boolean;
    isApi: boolean;
}>, options: ScanOptions): RouteManifest;
//# sourceMappingURL=scanner.d.ts.map