import type { RouteManifest } from '@evolv/core';
export interface EvolvDataResponse {
    data: unknown;
    meta?: Record<string, unknown>;
    route: {
        pageId: string;
        layoutIds: string[];
    };
}
export interface EvolvState {
    data: unknown;
    meta: Record<string, unknown>;
    route: {
        pageId: string;
        layoutIds: string[];
    };
    pathname: string;
    search: string;
}
export type Subscriber = (state: EvolvState) => void;
export declare class EvolvClientRouter {
    private router;
    private state;
    private loadedModules;
    private dataCache;
    private cacheLimit;
    private abortController;
    private subscribers;
    private prefetchObservers;
    private observer;
    constructor(manifest: RouteManifest);
    private init;
    getState(): EvolvState;
    match(path: string): import("@evolv/core").MatchedRoute;
    subscribe(fn: Subscriber): () => boolean;
    private publish;
    private handleClick;
    private handlePopState;
    navigate(path: string, options?: {
        replace?: boolean;
    }): Promise<void>;
    prefetch(path: string): Promise<void>;
    observe(el: HTMLElement, path: string): void;
    unobserve(el: HTMLElement): void;
    private handleIntersection;
    private fetchAndUpdate;
    private cacheData;
}
//# sourceMappingURL=client.d.ts.map