import type { Plugin } from 'vite';
import type { RouteManifest } from '@evolv/core';
export interface RouteSplittingOptions {
    outDir: string;
    report?: boolean;
}
export declare function routeSplittingPlugin(manifest: RouteManifest, options: RouteSplittingOptions): Plugin;
//# sourceMappingURL=route-splitting.d.ts.map