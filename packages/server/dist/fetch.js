import { createHash } from 'node:crypto';
export const FETCH_CACHE_MAX_SIZE = 1000;
const globalFetchCache = new Map();
const globalInflightFetches = new Map();
const tagToKeys = new Map();
function trackFetchTags(key, tags) {
    for (const tag of tags) {
        if (!tagToKeys.has(tag))
            tagToKeys.set(tag, new Set());
        tagToKeys.get(tag).add(key);
    }
}
export async function evolvFetch(input, init = {}, ctx) {
    const urlStr = typeof input === 'string' ? input : (input instanceof Request ? input.url : String(input));
    const method = init.method || 'GET';
    // Hash the body if present
    let bodyHash = '';
    if (init.body) {
        bodyHash = createHash('sha256').update(init.body.toString()).digest('hex');
    }
    // Subset of headers for cache key
    const relevantHeaders = {
        accept: init.headers?.['accept'] || init.headers?.['Accept'] || '',
        'content-type': init.headers?.['content-type'] || init.headers?.['Content-Type'] || '',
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
        const promise = globalInflightFetches.get(cacheKey);
        const res = await promise;
        return res.clone();
    }
    const fetchPromise = (async () => {
        try {
            const req = new Request(input, init);
            const res = await fetch(req);
            if (willCache && res.ok) {
                const clonedRes = res.clone();
                const arrayBuffer = await clonedRes.arrayBuffer();
                const headers = {};
                clonedRes.headers.forEach((v, k) => headers[k] = v);
                const entry = {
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
        }
        finally {
            globalInflightFetches.delete(cacheKey);
        }
    })();
    globalInflightFetches.set(cacheKey, fetchPromise);
    const response = await fetchPromise;
    return response.clone();
}
function createResponseFromCache(entry) {
    return new Response(entry.body, {
        status: entry.status,
        headers: new Headers(entry.headers)
    });
}
export function invalidateFetchKey(key) {
    const entry = globalFetchCache.get(key);
    if (entry) {
        for (const t of entry.tags) {
            tagToKeys.get(t)?.delete(key);
        }
        globalFetchCache.delete(key);
    }
}
export function invalidateFetchTags(tag) {
    const keys = tagToKeys.get(tag);
    if (keys) {
        for (const k of keys) {
            globalFetchCache.delete(k);
        }
        tagToKeys.delete(tag);
    }
}
