import type { LoadContext } from '@evolv/core';
export interface EvolvFetchInit extends Omit<RequestInit, 'cache'> {
    cache?: 'no-store' | 'force-cache' | 'auto';
    revalidate?: number | false;
    tags?: string[];
}
export declare const FETCH_CACHE_MAX_SIZE = 1000;
export declare function evolvFetch(input: RequestInfo, init: EvolvFetchInit | undefined, ctx: LoadContext): Promise<Response>;
export declare function invalidateFetchKey(key: string): void;
export declare function invalidateFetchTags(tag: string): void;
//# sourceMappingURL=fetch.d.ts.map