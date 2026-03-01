import type { RouteManifest, BuildManifest } from '@evolv/core';
import type { Adapter } from '@evolv/core/adapter';
export { scanRoutes, generateRouteManifestFromFiles, type ScanOptions, type ScannedFile } from './scanner.js';
export { evolvMacros as evolvVitePlugin } from './macros.js';
export interface BuildConfig {
    /** Project root directory */
    root: string;
    /** App directory (default: app/) */
    appDir: string;
    /** Output directory */
    outDir: string;
    /** Adapter for UI framework */
    adapter: Adapter;
    /** Environment */
    mode: 'development' | 'production';
    /** File extensions to scan */
    extensions: string[];
    /** Generate bundle insights report */
    report?: boolean;
}
export interface BuildResult {
    /** Generated route manifest */
    manifest: RouteManifest;
    /** Build manifest */
    build: BuildManifest;
    /** Output files */
    files: string[];
}
export interface BundlerIntegration {
    /** Build for production */
    build(config: BuildConfig): Promise<BuildResult>;
    /** Start dev server with HMR */
    dev(config: BuildConfig): Promise<DevServer>;
}
export interface DevServer {
    /** Server URL */
    url: string;
    /** Stop the server */
    close(): Promise<void>;
    /** HMR websocket port */
    hmrPort?: number;
}
export declare function build(config: BuildConfig): Promise<BuildResult>;
//# sourceMappingURL=index.d.ts.map