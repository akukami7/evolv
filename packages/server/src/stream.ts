import type { DeferredData } from '@evolv/core';

/**
 * Wraps a map of promises to be streamed incrementally
 */
export function defer<T extends Record<string, Promise<any>>>(promises: T): Record<keyof T, DeferredData<any>> {
    const result: any = {};
    for (const [key, promise] of Object.entries(promises)) {
        result[key] = {
            id: `defer-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            promise
        };
    }
    return result;
}
