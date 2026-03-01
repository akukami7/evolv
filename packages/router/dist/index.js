export function createRouter(manifest) {
    return new FileSystemRouter(manifest);
}
class FileSystemRouter {
    manifest;
    constructor(manifest) {
        this.manifest = manifest;
    }
    match(pathname) {
        const cleanPath = pathname.replace(/\/$/, '') || '/';
        for (const page of this.manifest.pages) {
            const match = this.matchRoute(cleanPath, page.segments);
            if (match) {
                return { type: 'page', route: page, params: match };
            }
        }
        for (const api of this.manifest.apis) {
            const match = this.matchRoute(cleanPath, api.segments);
            if (match) {
                return { type: 'api', route: api, params: match };
            }
        }
        return { type: '404' };
    }
    matchRoute(pathname, segments) {
        const parts = pathname.split('/').filter(Boolean);
        const params = {};
        let partIndex = 0;
        for (const segment of segments) {
            if (segment.type === 'static') {
                if (parts[partIndex] !== segment.value) {
                    return null;
                }
                partIndex++;
            }
            else if (segment.type === 'param') {
                const value = parts[partIndex];
                if (value === undefined && !segment.param.optional) {
                    return null;
                }
                if (segment.param.rest) {
                    params[segment.param.name] = parts.slice(partIndex).join('/');
                    return params;
                }
                if (value !== undefined) {
                    params[segment.param.name] = value;
                }
                partIndex++;
            }
        }
        if (partIndex !== parts.length) {
            return null;
        }
        return params;
    }
    getPageRoutes() {
        return this.manifest.pages;
    }
    getApiRoutes() {
        return this.manifest.apis;
    }
    getLayoutRoutes() {
        return this.manifest.layouts;
    }
}
export function generateRouteManifest(files, options) {
    const layouts = [];
    const pages = [];
    const apis = [];
    for (const file of files) {
        const routeInfo = parseRoutePath(file.path, options.appDir);
        if (file.isLayout) {
            layouts.push({
                type: 'layout',
                id: routeInfo.id,
                segments: routeInfo.segments,
                filePath: file.path,
                depth: routeInfo.segments.length,
            });
        }
        else if (file.isApi) {
            apis.push({
                type: 'api',
                id: routeInfo.id,
                path: segmentsToPath(routeInfo.segments),
                segments: routeInfo.segments,
                params: extractParams(routeInfo.segments),
                filePath: file.path,
                methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
            });
        }
        else {
            pages.push({
                type: 'page',
                id: routeInfo.id,
                path: segmentsToPath(routeInfo.segments),
                segments: routeInfo.segments,
                params: extractParams(routeInfo.segments),
                filePath: file.path,
                layoutIds: [],
            });
        }
    }
    pages.sort((a, b) => b.segments.length - a.segments.length);
    apis.sort((a, b) => b.segments.length - a.segments.length);
    return {
        pages,
        apis,
        layouts,
        version: '1',
        timestamp: Date.now(),
    };
}
function parseRoutePath(filePath, appDir) {
    const relativePath = filePath.replace(appDir, '').replace(/^\//, '');
    const segments = [];
    const dirParts = relativePath.split('/');
    const fileName = dirParts.pop() || '';
    for (const part of dirParts) {
        segments.push(...parseSegment(part));
    }
    const nameWithoutExt = fileName.replace(/\.(tsx?|jsx?|mjs|vue|svelte)$/, '');
    if (nameWithoutExt !== 'index' && nameWithoutExt !== 'page') {
        segments.push(...parseSegment(nameWithoutExt));
    }
    return {
        id: relativePath.replace(/\.(tsx?|jsx?|mjs|vue|svelte)$/, ''),
        segments,
    };
}
function parseSegment(part) {
    if (part.startsWith('[') && part.endsWith(']')) {
        const inner = part.slice(1, -1);
        if (inner.startsWith('...')) {
            return [
                {
                    type: 'param',
                    param: { name: inner.slice(3), optional: false, rest: true },
                },
            ];
        }
        if (inner.startsWith('[[') && inner.endsWith(']]')) {
            const name = inner.slice(2, -2);
            return [
                {
                    type: 'param',
                    param: { name, optional: true, rest: false },
                },
            ];
        }
        return [
            {
                type: 'param',
                param: { name: inner, optional: false, rest: false },
            },
        ];
    }
    return [{ type: 'static', value: part }];
}
function segmentsToPath(segments) {
    const parts = [];
    for (const seg of segments) {
        if (seg.type === 'static') {
            parts.push(seg.value);
        }
        else if (seg.type === 'param') {
            if (seg.param.rest) {
                parts.push(`...${seg.param.name}`);
            }
            else if (seg.param.optional) {
                parts.push(`[[${seg.param.name}]]`);
            }
            else {
                parts.push(`[${seg.param.name}]`);
            }
        }
    }
    return '/' + parts.join('/');
}
function extractParams(segments) {
    const params = [];
    for (const seg of segments) {
        if (seg.type === 'param') {
            params.push(seg.param);
        }
    }
    return params;
}
