import { join } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

interface CacheEntry {
    html: string;
    data: string;
    timestamp: number;
    revalidate: number;
    regenerating: boolean;
}

const memoryCache = new Map<string, CacheEntry>();
const pageTagToPaths = new Map<string, Set<string>>();

export function trackPageTag(path: string, tag: string) {
    if (!pageTagToPaths.has(tag)) pageTagToPaths.set(tag, new Set());
    pageTagToPaths.get(tag)!.add(path);
}

export function getPagesByTag(tag: string): string[] {
    const set = pageTagToPaths.get(tag);
    return set ? Array.from(set) : [];
}

export function initCache(manifest: any, outDir: string) {
    // Load initial static pages into memory cache
    for (const page of manifest.pages) {
        if (page.static && page.revalidate) {
            const outputName = page.path === '/' ? 'index' : page.path;
            const htmlPath = join(outDir, 'client', 'static', outputName, 'index.html');
            const dataPath = join(outDir, 'client', 'static', '__evolv/data', outputName + '.json');

            if (existsSync(htmlPath) && existsSync(dataPath)) {
                try {
                    const html = readFileSync(htmlPath, 'utf-8');
                    const data = readFileSync(dataPath, 'utf-8');
                    memoryCache.set(page.path, {
                        html,
                        data,
                        timestamp: Date.now(),
                        revalidate: page.revalidate,
                        regenerating: false,
                    });
                    console.log(`[ISR] Initialized cache for ${page.path}`);
                } catch (e) {
                    console.warn(`[ISR] Failed to load cache for ${page.path}`, e);
                }
            }
        }
    }
}

export function getCachedResponse(path: string, type: 'html' | 'data'): { content: string | null; stale: boolean } {
    const entry = memoryCache.get(path);
    if (!entry) return { content: null, stale: false };

    const now = Date.now();
    const age = (now - entry.timestamp) / 1000;
    const isStale = age > entry.revalidate;

    if (type === 'html') {
        return { content: entry.html, stale: isStale };
    } else {
        return { content: entry.data, stale: isStale };
    }
}

// Mutex to prevent multiple concurrent regenerations
export async function regenerateWithLock(
    path: string,
    revalidateTime: number,
    generator: () => Promise<{ html: string; data: string }>
) {
    const entry = memoryCache.get(path);
    if (entry?.regenerating) return; // Already regenerating

    if (entry) {
        entry.regenerating = true;
    } else {
        memoryCache.set(path, {
            html: '',
            data: '',
            timestamp: Date.now(),
            revalidate: revalidateTime,
            regenerating: true,
        });
    }

    try {
        const { html, data } = await generator();
        memoryCache.set(path, {
            html,
            data,
            timestamp: Date.now(),
            revalidate: revalidateTime,
            regenerating: false,
        });
        console.log(`[ISR] Regenerated cache for ${path}`);
    } catch (e) {
        console.error(`[ISR] Failed to regenerate ${path}`, e);
        const existing = memoryCache.get(path);
        if (existing) existing.regenerating = false;
    }
}

export async function invalidateCache(path: string, outDir?: string) {
    memoryCache.delete(path);
    if (!outDir) return;

    try {
        const { rm } = await import('node:fs/promises');
        const outputName = path === '/' ? 'index' : path.replace(/^\//, '');
        const htmlPath = join(outDir, 'client', 'static', outputName, 'index.html');
        const dataPath = join(outDir, 'client', 'static', '__evolv/data', outputName + '.json');

        await rm(htmlPath, { force: true });
        await rm(dataPath, { force: true });
    } catch {
        // Ignore fs errors silently
    }
}
