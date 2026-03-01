import type { DeferredData } from '@evolv/core';
/**
 * Wraps a map of promises to be streamed incrementally
 */
export declare function defer<T extends Record<string, Promise<any>>>(promises: T): Record<keyof T, DeferredData<any>>;
//# sourceMappingURL=stream.d.ts.map