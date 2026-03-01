import { createContext, useContext, useEffect, useState, createElement, type ReactNode, type MouseEvent, forwardRef } from 'react';
import { EvolvClientRouter, type EvolvState } from '@evolv/router/client';

const RouterContext = createContext<EvolvClientRouter | null>(null);
const StateContext = createContext<EvolvState | null>(null);

export function useEvolvRouter() {
    const router = useContext(RouterContext);
    if (!router && typeof window !== 'undefined') {
        throw new Error('useEvolvRouter must be used within an Evolv client app');
    }
    return router;
}

export function useEvolvData<T = unknown>() {
    const state = useContext(StateContext);
    if (!state) {
        throw new Error('useEvolvData must be used within an Evolv client app');
    }
    return state.data as T;
}

export function useEvolvMeta() {
    const state = useContext(StateContext);
    if (!state) {
        throw new Error('useEvolvMeta must be used within an Evolv client app');
    }
    return state.meta;
}

export interface LinkProps {
    href: string;
    replace?: boolean;
    prefetch?: boolean;
    children: ReactNode;
    className?: string;
    style?: React.CSSProperties;
    onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
    ({ href, replace, prefetch = true, children, onClick, ...props }, ref) => {
        const router = useEvolvRouter();

        const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
            onClick?.(e);
            if (e.defaultPrevented) return;
            if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
                return;
            }

            const target = e.currentTarget.target;
            if (target && target !== '_self') return;
            if (e.currentTarget.hasAttribute('download')) return;

            if (!href.startsWith('http') && !href.startsWith('//') && !href.startsWith('mailto:')) {
                e.preventDefault();
                router?.navigate(href, { replace });
            }
        };

        const handleMouseEnter = () => {
            if (prefetch && !href.startsWith('http') && !href.startsWith('//')) {
                router?.prefetch(href);
            }
        };

        return createElement('a', {
            ...props,
            ref: (node: HTMLAnchorElement | null): void => {
                if (typeof ref === 'function') {
                    ref(node);
                } else if (ref) {
                    (ref as React.MutableRefObject<HTMLAnchorElement | null>).current = node;
                }

                if (node && prefetch && !href.startsWith('http') && !href.startsWith('//')) {
                    router?.observe(node, href);
                }
            },
            href,
            onClick: handleClick,
            onMouseEnter: handleMouseEnter,
        }, children);
    }
);

Link.displayName = 'Link';

export interface StartClientOptions {
    pages: Record<string, () => Promise<unknown>>;
    layouts: Record<string, () => Promise<unknown>>;
}

export async function startClient({ pages, layouts }: StartClientOptions) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const g = window as any;
    if (!g.__EVOLV_ROUTE__ || !g.__EVOLV_DATA__) {
        console.error('[evolv] Missing initial state from server');
        return;
    }

    const { hydrateRoot } = await import('react-dom/client');
    const { EvolvClientRouter: RouterClass } = await import('@evolv/router/client');

    const manifest = g.__EVOLV_MANIFEST__ || {
        // If not injected, provide a basic structure EvolvClientRouter might need to function,
        // though injected manifest is preferred
        pages: [], apis: [], layouts: [], version: '1', timestamp: Date.now()
    };

    const router = new RouterClass(manifest);

    function EvolvApp({ initialComponents }: { initialComponents: { page: unknown, layouts: { id: string; component: unknown }[] } | null }) {
        const [state, setState] = useState(() => router.getState());

        useEffect(() => {
            const unsub = router.subscribe(setState);
            return () => { unsub(); };
        }, []);

        const [pageComponents, setPageComponents] = useState<{
            page: unknown,
            layouts: { id: string; component: unknown }[]
        } | null>(initialComponents);

        useEffect(() => {
            let isMounted = true;
            const loadComponents = async () => {
                try {
                    let pageResolver: null | (() => Promise<unknown>) = null;
                    for (const key of Object.keys(pages)) {
                        const normalizedKey = key.replace(/^\.\//, '').replace(/\.(tsx?|jsx?|mjs)$/, '');
                        if (normalizedKey === state.route.pageId) {
                            pageResolver = pages[key];
                            break;
                        }
                    }

                    if (!pageResolver) {
                        console.error('[evolv] Page component not found for', state.route.pageId, Object.keys(pages));
                        return;
                    }

                    const pageModule = await pageResolver() as { default: unknown };

                    const layoutComponents: { id: string; component: unknown }[] = [];
                    for (const layoutId of state.route.layoutIds) {
                        let layoutResolver: null | (() => Promise<unknown>) = null;
                        for (const key of Object.keys(layouts)) {
                            const normalizedKey = key.replace(/^\.\//, '').replace(/\.(tsx?|jsx?|mjs)$/, '');
                            if (normalizedKey === layoutId) {
                                layoutResolver = layouts[key];
                                break;
                            }
                        }
                        if (layoutResolver) {
                            const layoutMod = await layoutResolver() as { default: unknown };
                            layoutComponents.push({ id: layoutId, component: layoutMod.default });
                        } else {
                            console.error('[evolv] Layout component not found for', layoutId, Object.keys(layouts));
                            return;
                        }
                    }

                    if (isMounted) {
                        setPageComponents({
                            page: pageModule.default,
                            layouts: layoutComponents
                        });
                    }
                } catch (e) {
                    console.error('[evolv] Error loading components', e);
                }
            };

            // Only run loadComponents if the route has changed from the initial SSR state
            // to avoid re-fetching on mount and flashing null.
            if (state.route.pageId !== g.__EVOLV_ROUTE__?.pageId && !initialComponents) {
                loadComponents();
            } else if (state.route.pageId !== g.__EVOLV_ROUTE__?.pageId) {
                loadComponents();
            }

            return () => { isMounted = false; };
        }, [state.route]);

        if (!pageComponents) return null;

        const isNestedData = state.data && typeof state.data === 'object' && 'page' in state.data;
        const pageData = isNestedData ? (state.data as Record<string, unknown>).page : state.data;

        const queryProps = new URLSearchParams(state.search);

        // Use manually extracted params as a fallback if match returns undefined
        let matchParams: Record<string, string> = {};
        const match = router.match(state.pathname);
        if (match.type === 'page') {
            matchParams = match.params;
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const pageElement = createElement(pageComponents.page as any, {
            data: pageData,
            params: matchParams,
            query: queryProps,
            key: state.route.pageId
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let tree: any = pageElement;
        for (let i = pageComponents.layouts.length - 1; i >= 0; i--) {
            const layout = pageComponents.layouts[i];
            const lDataItems = isNestedData ? (state.data as Record<string, unknown>).layouts as any[] : [];
            const lData = lDataItems?.find((l: any) => l.id === layout.id)?.props || {};

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            tree = createElement(layout.component as any, {
                key: layout.id,
                data: lData,
                params: matchParams,
                query: queryProps,
            }, tree) as any;
        }

        return createElement(RouterContext.Provider, { value: router },
            createElement(StateContext.Provider, { value: state }, tree)
        );
    }

    // Pre-load the initial components *before* calling hydrateRoot to prevent hydration mismatch
    async function preloadInitial() {
        const routeInfo = g.__EVOLV_ROUTE__;
        let pageComponent: unknown = null;
        const layoutComponents: { id: string; component: unknown }[] = [];

        for (const key of Object.keys(pages)) {
            const normalizedKey = key.replace(/^\.\//, '').replace(/\.(tsx?|jsx?|mjs)$/, '');
            if (normalizedKey === routeInfo.pageId) {
                const mod = await pages[key]() as { default: unknown };
                pageComponent = mod.default;
                break;
            }
        }

        for (const layoutId of routeInfo.layoutIds) {
            for (const key of Object.keys(layouts)) {
                const normalizedKey = key.replace(/^\.\//, '').replace(/\.(tsx?|jsx?|mjs)$/, '');
                if (normalizedKey === layoutId) {
                    const mod = await layouts[key]() as { default: unknown };
                    layoutComponents.push({ id: layoutId, component: mod.default });
                    break;
                }
            }
        }

        return { page: pageComponent, layouts: layoutComponents };
    }

    const initialComponents = await preloadInitial();

    const rootEl = document.getElementById('evolv-root');
    if (rootEl) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        hydrateRoot(rootEl, createElement(EvolvApp as any, { initialComponents }));
    } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        hydrateRoot(document, createElement(EvolvApp as any, { initialComponents }), {
            onRecoverableError: (err) => {
                // Vite injects scripts into HTML during dev mode which can trigger expected hydration mismatches.
                if (err && String(err).includes('Hydration failed')) return;
                console.error(err);
            }
        });
    }
}
