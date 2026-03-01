export declare function trackPageTag(path: string, tag: string): void;
export declare function getPagesByTag(tag: string): string[];
export declare function initCache(manifest: any, outDir: string): void;
export declare function getCachedResponse(path: string, type: 'html' | 'data'): {
    content: string | null;
    stale: boolean;
};
export declare function regenerateWithLock(path: string, revalidateTime: number, generator: () => Promise<{
    html: string;
    data: string;
}>): Promise<void>;
export declare function invalidateCache(path: string, outDir?: string): Promise<void>;
//# sourceMappingURL=cache.d.ts.map