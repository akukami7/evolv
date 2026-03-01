import { compose } from './middleware.js';
import { ActionRegistry, verifyActionToken, generateActionId, signActionToken, EVOLV_ACTION_SECRET } from './actions.js';
export * from './middleware.js';
export * from './adapters.js';
export * from './cookies.js';
export * from './session.js';
export * from './auth.js';
export * from './env.js';
export * from './observability.js';
export * from './utils/getPort.js';
export * from './fetch.js';
export * from './stream.js';
import { applyCompression } from './compression.js';
import { applyCacheHeaders } from './cache-headers.js';
import { handleETag } from './etag.js';
export async function handleRequest(request, ctx) {
    const url = new URL(request.url);
    let cryptoProvider = ctx.config.crypto;
    if (!cryptoProvider) {
        if (typeof process !== 'undefined' && process.versions?.node) {
            cryptoProvider = (await import('./adapters/node.js')).NodeAdapter.crypto;
        }
        else {
            cryptoProvider = (await import('./adapters/edge.js')).EdgeAdapter.crypto;
        }
    }
    const matched = ctx.config.router.match(url.pathname);
    const reqCtx = {
        url,
        manifest: ctx.manifest,
        params: matched.type !== '404' ? matched.params : {},
        route: matched.type !== '404' ? matched.route : undefined,
        env: typeof process !== 'undefined' ? process.env : {},
        crypto: cryptoProvider,
    };
    if (!ctx.actionRegistry) {
        ctx.actionRegistry = new ActionRegistry();
        ctx.actionRegistry.initFromManifest(ctx.manifest);
    }
    const routeHandler = async () => {
        // Re-evaluate URL in case a middleware altered reqCtx.url via rewrite
        const currentUrl = reqCtx.url;
        let baseResponse;
        if (currentUrl.pathname === '/__evolv/action' && request.method === 'POST') {
            baseResponse = await handleActionRoute(request, ctx, currentUrl);
        }
        else if (currentUrl.pathname === '/__evolv/data') {
            baseResponse = await handleDataRoute(request, ctx, currentUrl);
        }
        else {
            const currentMatched = ctx.config.router.match(currentUrl.pathname);
            if (currentMatched.type === 'api') {
                baseResponse = await handleApiRoute(request, currentMatched.route, currentMatched.params, ctx);
            }
            else if (currentMatched.type === 'page') {
                baseResponse = await handlePageRoute(request, currentMatched.route, currentMatched.params, ctx, currentUrl);
            }
            else {
                baseResponse = new Response('Not Found', { status: 404 });
            }
        }
        return applyCompression(baseResponse, request);
    };
    return compose(request, reqCtx, ctx.config.plugins || [], ctx.config.middleware || [], routeHandler);
}
async function handleDataRoute(request, ctx, currentUrl) {
    const targetPath = currentUrl.searchParams.get('path');
    if (!targetPath)
        return new Response(JSON.stringify({ error: 'Missing path' }), { status: 400 });
    const targetUrl = new URL(targetPath, request.url);
    const matched = ctx.config.router.match(targetUrl.pathname);
    if (matched.type !== 'page') {
        return new Response(JSON.stringify({ error: 'Not Found' }), { status: 404 });
    }
    const route = matched.route;
    // Check ISR cache
    if (route.static && route.revalidate) {
        const { getCachedResponse, regenerateWithLock } = await import('./cache.js');
        const { content, stale } = getCachedResponse(targetUrl.pathname, 'data');
        if (content && !stale) {
            let res = new Response(content, { status: 200, headers: { 'Content-Type': 'application/json' } });
            res = applyCacheHeaders(res, { type: 'data', revalidate: route.revalidate });
            const etagRes = handleETag(request, res, content);
            return etagRes || res;
        }
        if (content && stale) {
            regenerateWithLock(targetUrl.pathname, route.revalidate, async () => {
                const res = await generatePageAndData(route, matched.params, targetUrl, ctx);
                if (res.type === 'success') {
                    const dataResp = JSON.stringify({ data: res.combinedData, meta: res.meta, route: { pageId: route.id, layoutIds: route.layoutIds } });
                    return { html: res.html, data: dataResp };
                }
                return { html: '', data: '' };
            });
            let res = new Response(content, { status: 200, headers: { 'Content-Type': 'application/json' } });
            res = applyCacheHeaders(res, { type: 'data', revalidate: route.revalidate });
            const etagRes = handleETag(request, res, content);
            return etagRes || res;
        }
    }
    const result = await generatePageAndData(route, matched.params, targetUrl, ctx);
    if (result.type === 'response')
        return result.response;
    const dataResponse = JSON.stringify({
        data: result.combinedData,
        meta: result.meta,
        route: { pageId: route.id, layoutIds: route.layoutIds },
        actions: result.actions
    });
    if (route.static && route.revalidate) {
        const { regenerateWithLock } = await import('./cache.js');
        regenerateWithLock(targetUrl.pathname, route.revalidate, async () => ({ html: result.html, data: dataResponse }));
    }
    let res = new Response(dataResponse, {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
    });
    res = applyCacheHeaders(res, { type: 'data', revalidate: route.revalidate });
    const etagRes = handleETag(request, res, dataResponse);
    return etagRes || res;
}
async function handleApiRoute(request, route, _params, ctx) {
    const method = request.method;
    const mod = (await ctx.config.moduleLoader(route.filePath));
    const handler = mod[method];
    if (!handler) {
        return new Response('Method Not Allowed', { status: 405 });
    }
    const res = await Promise.resolve(handler(request));
    return applyCacheHeaders(res, { type: 'api' });
}
async function generatePageAndData(route, params, currentUrl, ctx) {
    const mod = (await ctx.config.moduleLoader(route.filePath));
    const tags = new Set();
    const loadContext = {
        request: new Request(currentUrl.href),
        url: currentUrl,
        params,
        query: currentUrl.searchParams,
        platform: {},
        trackTag: (tag) => tags.add(tag),
    };
    let data = null;
    let status = 200;
    const headers = new Headers();
    if (mod.load) {
        const result = await Promise.resolve(mod.load(loadContext));
        if (result.type === 'redirect') {
            headers.set('Location', result.location);
            return { type: 'response', response: new Response(null, { status: result.status ?? 307, headers }) };
        }
        if (result.type === 'error') {
            status = result.status ?? 500;
            data = { error: result.error };
        }
        if (result.type === 'notFound') {
            status = 404;
        }
        if (result.type === 'data') {
            data = result.data;
            if (result.status)
                status = result.status;
            if (result.headers) {
                const h = new Headers(result.headers);
                h.forEach((v, k) => headers.set(k, v));
            }
        }
    }
    const layoutComponents = [];
    const layoutData = [];
    const actionsMap = {};
    const pageActionId = generateActionId(route.filePath, 'action');
    if (typeof mod.action === 'function') {
        actionsMap.page = {
            id: pageActionId,
            token: await signActionToken(pageActionId, Date.now() + 3600_000, EVOLV_ACTION_SECRET)
        };
    }
    for (const layoutId of route.layoutIds) {
        const layoutRoute = ctx.manifest.layouts.find((l) => l.id === layoutId);
        if (layoutRoute) {
            const layoutMod = (await ctx.config.moduleLoader(layoutRoute.filePath));
            let props = {};
            if (layoutMod.load) {
                const res = await Promise.resolve(layoutMod.load(loadContext));
                if (res.type === 'data')
                    props = res.data;
            }
            if (typeof layoutMod.action === 'function') {
                const id = generateActionId(layoutRoute.filePath, 'action');
                if (!actionsMap.layouts)
                    actionsMap.layouts = [];
                actionsMap.layouts.push({ id, token: await signActionToken(id, Date.now() + 3600_000, EVOLV_ACTION_SECRET) });
            }
            layoutComponents.push({ component: layoutMod.default, props });
            layoutData.push({ id: layoutId, props });
        }
    }
    const combinedContextData = {
        page: data,
        layouts: layoutData,
    };
    const meta = mod.meta;
    function findDeferredPromises(obj, promises = []) {
        if (!obj || typeof obj !== 'object')
            return promises;
        if (obj.id && obj.promise instanceof Promise) {
            promises.push({ id: obj.id, promise: obj.promise });
            return promises;
        }
        for (const key in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, key)) {
                findDeferredPromises(obj[key], promises);
            }
        }
        return promises;
    }
    const deferred = findDeferredPromises(combinedContextData);
    const renderResult = await ctx.config.renderer.render({
        route,
        component: mod.default,
        layouts: layoutComponents,
        meta,
        context: {
            data: combinedContextData,
            params,
            query: currentUrl.searchParams,
            url: currentUrl,
            actions: actionsMap,
        },
        manifest: ctx.manifest,
    });
    const parsedRender = typeof renderResult === 'string' || (renderResult && 'getReader' in renderResult)
        ? { html: renderResult, headers: undefined }
        : renderResult;
    if (parsedRender.headers) {
        parsedRender.headers.forEach((v, k) => headers.set(k, v));
    }
    let htmlStr = '';
    if (typeof parsedRender.html === 'string') {
        htmlStr = parsedRender.html;
    }
    else {
        htmlStr = await streamToString(parsedRender.html);
    }
    const actionsScript = `<script>window.__EVOLV_ACTIONS__=${JSON.stringify(actionsMap)}</script>`;
    htmlStr = htmlStr.replace('</head>', `${actionsScript}</head>`);
    return { type: 'success', html: htmlStr, combinedData: combinedContextData, meta, status, headers, actions: actionsMap, deferred, tags: Array.from(tags) };
}
async function streamToString(stream) {
    const chunks = [];
    for await (const chunk of stream)
        chunks.push(Buffer.from(chunk));
    return Buffer.concat(chunks).toString('utf-8');
}
async function handlePageRoute(_request, route, params, ctx, currentUrl) {
    if (route.static && route.revalidate) {
        const { getCachedResponse, regenerateWithLock } = await import('./cache.js');
        const { content, stale } = getCachedResponse(currentUrl.pathname, 'html');
        if (content && !stale) {
            let res = new Response(content, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
            res = applyCacheHeaders(res, { type: 'html', revalidate: route.revalidate });
            const etagRes = handleETag(_request, res, content);
            return etagRes || res;
        }
        if (content && stale) {
            regenerateWithLock(currentUrl.pathname, route.revalidate, async () => {
                const res = await generatePageAndData(route, params, currentUrl, ctx);
                if (res.type === 'success') {
                    // Track tags during static cache generation
                    const { trackPageTag } = await import('./cache.js');
                    if (res.tags) {
                        for (const tag of res.tags)
                            trackPageTag(currentUrl.pathname, tag);
                    }
                    return { html: res.html, data: JSON.stringify({ data: res.combinedData, meta: res.meta, route: { pageId: route.id, layoutIds: route.layoutIds }, actions: res.actions }) };
                }
                return { html: '', data: '' };
            });
            let res = new Response(content, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
            res = applyCacheHeaders(res, { type: 'html', revalidate: route.revalidate });
            const etagRes = handleETag(_request, res, content);
            return etagRes || res;
        }
    }
    const result = await generatePageAndData(route, params, currentUrl, ctx);
    if (result.type === 'response')
        return result.response;
    if (route.static && route.revalidate) {
        const { regenerateWithLock } = await import('./cache.js');
        const dataResponse = JSON.stringify({ data: result.combinedData, meta: result.meta, route: { pageId: route.id, layoutIds: route.layoutIds }, actions: result.actions });
        regenerateWithLock(currentUrl.pathname, route.revalidate, async () => ({ html: result.html, data: dataResponse }));
    }
    let finalHtml = result.html;
    if (ctx.config.env === 'production') {
        const { readFileSync, existsSync } = await import('node:fs');
        const { join } = await import('node:path');
        const chunksPath = join(ctx.config.root, 'dist/route-chunks.json');
        let routeChunks = {};
        if (existsSync(chunksPath)) {
            try {
                routeChunks = JSON.parse(readFileSync(chunksPath, 'utf8'));
            }
            catch (e) {
                console.warn('[evolv] Failed to parse route-chunks.json', e);
            }
        }
        const chunks = routeChunks[route.path] || { js: [], css: [] };
        const preloads = chunks.js.map(js => `<link rel="modulepreload" href="${js}">`).join('');
        const styles = chunks.css.map(css => `<link rel="stylesheet" href="${css}">`).join('');
        const chunksScript = `<script>window.__EVOLV_CHUNKS__=${JSON.stringify(routeChunks)}</script>`;
        finalHtml = finalHtml.replace('</head>', `${preloads}${styles}${chunksScript}</head>`);
    }
    if (ctx.config.env === 'development') {
        const sizeKB = new TextEncoder().encode(finalHtml).length / 1024;
        if (sizeKB > 150) {
            console.warn(`[evolv] Warning: Large HTML response detected (${sizeKB.toFixed(1)} KB). Consider code-splitting, pagination, or reducing data.`);
        }
    }
    let res = new Response(finalHtml, {
        status: result.status,
        headers: result.headers,
    });
    res = applyCacheHeaders(res, {
        type: 'html',
        revalidate: route.revalidate
    });
    const etagRes = handleETag(_request, res, finalHtml);
    return etagRes || res;
}
async function handleActionRoute(request, ctx, url) {
    const isForm = request.headers.get('x-evolv-action-kind') === 'form' || request.headers.get('content-type')?.includes('multipart/form-data') || request.headers.get('content-type')?.includes('application/x-www-form-urlencoded');
    let input;
    let finalActionId = request.headers.get('x-evolv-action-id') || '';
    let finalActionToken = request.headers.get('x-evolv-action-token') || '';
    if (isForm) {
        input = await request.formData();
        if (!finalActionId)
            finalActionId = input.get('__evolv_action_id');
        if (!finalActionToken)
            finalActionToken = input.get('__evolv_action_token');
    }
    else {
        input = await request.json();
    }
    if (!finalActionId || !finalActionToken) {
        return new Response('Missing action credentials', { status: 400 });
    }
    const isValid = await verifyActionToken(finalActionToken, finalActionId, EVOLV_ACTION_SECRET);
    if (!isValid) {
        return new Response('Invalid or expired action token', { status: 403 });
    }
    const filePath = ctx.actionRegistry.getFilePath(finalActionId);
    if (!filePath) {
        return new Response('Action not found', { status: 404 });
    }
    const mod = await ctx.config.moduleLoader(filePath);
    if (typeof mod.action !== 'function') {
        return new Response('Action not implemented', { status: 501 });
    }
    const { invalidateCache } = await import('./cache.js');
    const actionCtx = {
        request,
        url,
        params: {},
        query: url.searchParams,
        platform: {},
        revalidatePath: async (path) => {
            await invalidateCache(path, ctx.config.env === 'production' ? ctx.config.outDir : undefined);
        }
    };
    const result = await mod.action(input, actionCtx);
    if (result.type === 'redirect') {
        return new Response(null, { status: result.status || 303, headers: { Location: result.location } });
    }
    if (result.type === 'json') {
        return new Response(JSON.stringify(result.data), { status: result.status || 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (result.type === 'revalidate') {
        for (const p of result.paths) {
            await invalidateCache(p, ctx.config.env === 'production' ? ctx.config.outDir : undefined);
        }
        if (result.then) {
            if (result.then.type === 'redirect') {
                return new Response(null, { status: result.then.status || 303, headers: { Location: result.then.location } });
            }
            if (result.then.type === 'json') {
                return new Response(JSON.stringify(result.then.data), { status: result.then.status || 200, headers: { 'Content-Type': 'application/json' } });
            }
        }
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}
export { handleRequest as devHandleRequest };
export { handleRequest as prodHandleRequest };
export { initCache, invalidateCache } from './cache.js';
