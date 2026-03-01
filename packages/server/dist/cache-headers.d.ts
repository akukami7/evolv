export interface CacheHeaderOptions {
    type: 'html' | 'data' | 'asset' | 'api';
    revalidate?: number;
}
export declare function cacheHeaders(options: CacheHeaderOptions): string;
export declare function applyCacheHeaders(res: Response, options: CacheHeaderOptions): Response;
//# sourceMappingURL=cache-headers.d.ts.map