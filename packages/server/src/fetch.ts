import { createHash } from 'node:crypto';
import type { LoadContext } from '@evolv/core';

export interface EvolvFetchInit extends Omit<RequestInit, 'cache'> {
    cache?: 'no-store' | 'force-cache' | 'auto';
    revalidate?: number | false;
    tags?: string[];
}

interface CacheEntry {
    status: number;
    headers: Record<string, string>;
    body: ArrayBuffer;
    timestamp: number;
    revalidate: number | false;
    tags: string[];
}

export const FETCH_CACHE_MAX_SIZE = 1000;
const globalFetchCache = new Map<string, CacheEntry>();
const globalInflightFetches = new Map<string, Promise<Response>>();
const tagToKeys = new Map<string, Set<string>>();

function trackFetchTags(key: string, tags: string[]) {
    for (const tag of tags) {
        if (!tagToKeys.has(tag)) tagToKeys.set(tag, new Set());
        tagToKeys.get(tag)!.add(key);
    }
}

export async function evolvFetch(
    input: RequestInfo,
    init: EvolvFetchInit = {},
    ctx: LoadContext
): Promise<Response> {
    const urlStr = typeof input === 'string' ? input : (input instanceof Request ? input.url : String(input));
    const method = init.method || 'GET';

    // Hash the body if present
    let bodyHash = '';
    if (init.body) {
        bodyHash = createHash('sha256').update((init.body as any).toString()).digest('hex');
    }

    // Subset of headers for cache key
    const relevantHeaders = {
        accept: (init.headers as any)?.['accept'] || (init.headers as any)?.['Accept'] || '',
        'content-type': (init.headers as any)?.['content-type'] || (init.headers as any)?.['Content-Type'] || '',
    };

    const keyString = `${method}|${urlStr}|${bodyHash}|${JSON.stringify(relevantHeaders)}`;
    const cacheKey = createHash('sha256').update(keyString).digest('hex');

    const cacheMode = init.cache || 'auto';
    const revalidate = init.revalidate;

    const willCache = cacheMode === 'force-cache' || (cacheMode === 'auto' && typeof revalidate === 'number');

    // Tags tracking
    if (init.tags && init.tags.length > 0 && ctx.trackTag) {
        for (const tag of init.tags) {
            ctx.trackTag(tag);
        }
    }

    // Check LRU Cache
    if (willCache) {
        const entry = globalFetchCache.get(cacheKey);
        if (entry) {
            const isStale = typeof entry.revalidate === 'number'
                ? (Date.now() - entry.timestamp) / 1000 > entry.revalidate
                : false;

            if (!isStale) {
                return createResponseFromCache(entry);
            }
        }
    }

    // Deduplication
    if (globalInflightFetches.has(cacheKey)) {
        const promise = globalInflightFetches.get(cacheKey)!;
        const res = await promise;
        return res.clone();
    }

    const fetchPromise = (async () => {
        try {
            const req = new Request(input, init as unknown as RequestInit);
            const res = await fetch(req);

            if (willCache && res.ok) {
                const clonedRes = res.clone();
                const arrayBuffer = await clonedRes.arrayBuffer();

                const headers: Record<string, string> = {};
                clonedRes.headers.forEach((v, k) => headers[k] = v);

                const entry: CacheEntry = {
                    status: clonedRes.status,
                    headers,
                    body: arrayBuffer,
                    timestamp: Date.now(),
                    revalidate: revalidate ?? false,
                    tags: init.tags || []
                };

                // LRU evict
                if (globalFetchCache.size >= FETCH_CACHE_MAX_SIZE) {
                    const firstKey = globalFetchCache.keys().next().value;
                    if (firstKey) {
                        const oldEntry = globalFetchCache.get(firstKey);
                        if (oldEntry && oldEntry.tags) {
                            for (const t of oldEntry.tags) {
                                tagToKeys.get(t)?.delete(firstKey);
                            }
                        }
                        globalFetchCache.delete(firstKey);
                    }
                }

                globalFetchCache.set(cacheKey, entry);
                trackFetchTags(cacheKey, entry.tags);
            }

            return res;
        } finally {
            globalInflightFetches.delete(cacheKey);
        }
    })();

    globalInflightFetches.set(cacheKey, fetchPromise);

    const response = await fetchPromise;
    return response.clone();
}

function createResponseFromCache(entry: CacheEntry): Response {
    return new Response(entry.body, {
        status: entry.status,
        headers: new Headers(entry.headers)
    });
}

export function invalidateFetchKey(key: string) {
    const entry = globalFetchCache.get(key);
    if (entry) {
        for (const t of entry.tags) {
            tagToKeys.get(t)?.delete(key);
        }
        globalFetchCache.delete(key);
    }
}

export function invalidateFetchTags(tag: string) {
    const keys = tagToKeys.get(tag);
    if (keys) {
        for (const k of keys) {
            globalFetchCache.delete(k);
        }
        tagToKeys.delete(tag);
    }
}
