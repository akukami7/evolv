import type { RouteManifest } from '@evolv/core';
import { createRouter, type Router } from './index.js';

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

export class EvolvClientRouter {
    private router: Router;
    private state!: EvolvState;
    private loadedModules = new Map<string, any>();

    private dataCache = new Map<string, EvolvDataResponse>();
    private cacheLimit = 20;

    private abortController: AbortController | null = null;
    private subscribers = new Set<Subscriber>();
    private prefetchObservers = new Map<HTMLElement, IntersectionObserver>();
    private observer: IntersectionObserver | null = null;

    constructor(manifest: RouteManifest) {
        this.router = createRouter(manifest);

        if (typeof window !== 'undefined') {
            this.init();
        }
    }

    private init() {
        // Read initial state injected by server
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const g = window as any;
        const initialRouteInfo = g.__EVOLV_ROUTE__;
        const initialData = g.__EVOLV_DATA__;

        if (initialRouteInfo) {
            this.state = {
                data: initialData,
                meta: {}, // Initial meta could also be injected
                route: initialRouteInfo,
                pathname: window.location.pathname,
                search: window.location.search,
            };

            // Cache initial state
            this.cacheData(window.location.pathname + window.location.search, {
                data: initialData,
                route: initialRouteInfo,
            });
        }

        // Set up history integration
        window.addEventListener('popstate', this.handlePopState);

        // Set up global click interception for Link tags
        document.addEventListener('click', this.handleClick);

        // Setup intersection observer for prefetching
        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver(this.handleIntersection, {
                rootMargin: '50px', // start prefetch 50px before entering viewport
            });
        }
    }

    public getState() {
        return this.state;
    }

    public match(path: string) {
        return this.router.match(path);
    }

    public subscribe(fn: Subscriber) {
        this.subscribers.add(fn);
        return () => this.subscribers.delete(fn);
    }

    private publish() {
        for (const sub of this.subscribers) {
            sub(this.state);
        }
    }

    private handleClick = (e: MouseEvent) => {
        // Only handle standard left clicks without modifiers
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
            return;
        }

        // Find the closest anchor element
        let el = e.target as HTMLElement | null;
        while (el && el.tagName !== 'A') {
            el = el.parentElement;
        }

        if (!el || !(el instanceof HTMLAnchorElement)) return;

        // Ignore cross-origin, external, download links
        const target = el.target;
        if (target && target !== '_self') return;
        if (el.hasAttribute('download')) return;

        const href = el.getAttribute('href');
        if (!href || href.startsWith('http') || href.startsWith('//') || href.startsWith('mailto:')) {
            return; // External or special link
        }

        // Attempt to handle internally
        e.preventDefault();
        this.navigate(href);
    };

    private handlePopState = (_e: PopStateEvent) => {
        this.fetchAndUpdate(window.location.pathname + window.location.search);
    };

    public async navigate(path: string, options: { replace?: boolean } = {}) {
        if (this.state && path === this.state.pathname + this.state.search && !options.replace) {
            return; // Already there
        }

        if (options.replace) {
            window.history.replaceState(null, '', path);
        } else {
            window.history.pushState(null, '', path);
        }

        await this.fetchAndUpdate(path);

        // Scroll to top on new navigation
        if (!options.replace) {
            window.scrollTo(0, 0);
        }
    }

    public async prefetch(path: string) {
        // Only prefetch valid internal routes
        const [pathname] = path.split('?');
        const match = this.router.match(pathname);
        if (match.type !== 'page') return;

        // Prefetch data
        if (!this.dataCache.has(path)) {
            try {
                const res = await fetch(`/__evolv/data?path=${encodeURIComponent(path)}`);
                if (res.ok) {
                    const data = await res.json() as EvolvDataResponse;
                    this.cacheData(path, data);
                }
            } catch {
                // Ignore prefetch failures silently
            }
        }

        // Prefetch JS modules
        const g = window as any;
        const chunks = g.__EVOLV_CHUNKS__?.[pathname];

        if (chunks) {
            chunks.js.forEach((js: string) => {
                if (!document.querySelector(`link[href="${js}"]`)) {
                    const link = document.createElement('link');
                    link.rel = 'modulepreload';
                    link.href = js;
                    document.head.appendChild(link);
                }
            });
        }

        const importUrl = chunks?.js?.[0] || `/__evolv/route?path=${pathname}`;
        if (!this.loadedModules.has(importUrl)) {
            try {
                const mod = await import(/* @vite-ignore */ importUrl);
                this.loadedModules.set(importUrl, mod);
            } catch (e) {
                console.warn('[evolv] Prefetch JS failed', e);
            }
        }
    }

    public observe(el: HTMLElement, path: string) {
        if (this.observer) {
            el.dataset.evolvPath = path;
            this.observer.observe(el);
            this.prefetchObservers.set(el, this.observer);
        }
    }

    public unobserve(el: HTMLElement) {
        if (this.observer) {
            this.observer.unobserve(el);
            this.prefetchObservers.delete(el);
        }
    }

    private handleIntersection = (entries: IntersectionObserverEntry[]) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                const el = entry.target as HTMLElement;
                const path = el.dataset.evolvPath;
                if (path) {
                    this.prefetch(path);
                }
            }
        }
    };

    private async fetchAndUpdate(path: string) {
        // Clean URL
        const [pathname, search = ''] = path.split('?');
        const searchPart = search ? `?${search}` : '';

        // Match route
        const match = this.router.match(pathname);
        if (match.type !== 'page') {
            // Not a page route (might be API or 404), fallback to full reload
            window.location.href = path;
            return;
        }

        // Cancel existing
        if (this.abortController) {
            this.abortController.abort();
        }
        this.abortController = new AbortController();

        try {
            let dataRes = this.dataCache.get(path);

            if (!dataRes) {
                // Fetch new data
                const res = await fetch(`/__evolv/data?path=${encodeURIComponent(path)}`, {
                    signal: this.abortController.signal
                });

                if (!res.ok) {
                    // Handle redirect or error
                    if (res.redirected) {
                        window.location.href = res.url;
                        return;
                    }
                    throw new Error(`Failed to load data for ${path}`);
                }

                dataRes = await res.json() as EvolvDataResponse;
                this.cacheData(path, dataRes);
            }

            this.state = {
                data: dataRes.data,
                meta: dataRes.meta || {},
                route: dataRes.route,
                pathname,
                search: searchPart,
            };

            // Update title
            if (this.state.meta.title) {
                document.title = this.state.meta.title as string;
            }

            this.publish();

        } catch (e) {
            if (e instanceof Error && e.name === 'AbortError') {
                // Deliberate cancellation, ignore
            } else {
                console.error('[evolv] Data fetch failed', e);
                // Fallback to full reload on error
                window.location.href = path;
            }
        } finally {
            this.abortController = null;
        }
    }

    private cacheData(path: string, data: EvolvDataResponse) {
        this.dataCache.set(path, data);

        // LRU basic eviction (keys map maintains insertion order)
        if (this.dataCache.size > this.cacheLimit) {
            const firstKey = this.dataCache.keys().next().value;
            if (firstKey) {
                this.dataCache.delete(firstKey);
            }
        }
    }
}
