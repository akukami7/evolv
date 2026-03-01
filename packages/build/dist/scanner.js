import { readdir } from 'node:fs/promises';
import { join, relative, extname, dirname, basename } from 'node:path';
/**
 * Scan app directory and generate route manifest
 */
export async function scanRoutes(options) {
    const files = await scanDirectory(options.appDir, options);
    const layouts = [];
    const pages = [];
    const apis = [];
    // Pass 1: collect all routes (layoutIds placeholder — filled in pass 2)
    const pageFiles = [];
    for (const file of files) {
        const id = file.relativePath.replace(/\.(tsx?|jsx?|mjs)$/, '').replace(/\\/g, '/');
        if (file.type === 'layout') {
            layouts.push({
                type: 'layout',
                id,
                segments: file.segments,
                filePath: file.absolutePath,
                depth: file.segments.filter(s => s.type === 'static').length,
            });
        }
        else if (file.type === 'api') {
            apis.push({
                type: 'api',
                id,
                path: file.routePath,
                segments: file.segments,
                params: file.params,
                filePath: file.absolutePath,
                methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
            });
        }
        else {
            pageFiles.push(file);
            pages.push({
                type: 'page',
                id,
                path: file.routePath,
                segments: file.segments,
                params: file.params,
                filePath: file.absolutePath,
                layoutIds: [], // filled in pass 2
            });
        }
    }
    // Pass 2: assign layoutIds now that all layouts are known
    for (let i = 0; i < pages.length; i++) {
        pages[i].layoutIds = findLayoutIds(pageFiles[i], layouts);
    }
    // Sort by specificity (more specific routes first)
    pages.sort((a, b) => compareRouteSpecificity(a, b));
    apis.sort((a, b) => compareRouteSpecificity(a, b));
    return {
        pages,
        apis,
        layouts,
        version: '1',
        timestamp: Date.now(),
    };
}
/**
 * Recursively scan directory for route files
 */
async function scanDirectory(dir, options) {
    const files = [];
    const skipDirs = new Set(['components', 'lib', 'utils', 'hooks', 'styles', 'assets', 'node_modules', '__tests__']);
    async function scan(currentDir) {
        const entries = await readdir(currentDir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = join(currentDir, entry.name);
            if (entry.isDirectory()) {
                if (!skipDirs.has(entry.name)) {
                    await scan(fullPath);
                }
            }
            else if (isValidRouteFile(entry.name, options.extensions)) {
                const file = parseRouteFile(fullPath, dir, options.extensions);
                if (file) {
                    files.push(file);
                }
            }
        }
    }
    await scan(dir);
    return files;
}
/**
 * Check if file has valid route extension
 */
function isValidRouteFile(filename, extensions) {
    // Skip TypeScript declaration files
    if (filename.endsWith('.d.ts') || filename.endsWith('.d.tsx'))
        return false;
    // Skip entry files
    if (filename.startsWith('entry.'))
        return false;
    // Skip CSS/style files
    if (filename.endsWith('.css') || filename.endsWith('.scss'))
        return false;
    const ext = extname(filename);
    return extensions.includes(ext);
}
/**
 * Parse a route file and extract metadata
 */
function parseRouteFile(absolutePath, appDir, _extensions) {
    const relativePath = relative(appDir, absolutePath);
    const filename = basename(absolutePath);
    const ext = extname(filename);
    const nameWithoutExt = filename.slice(0, -ext.length);
    // Determine file type
    let type;
    if (nameWithoutExt === 'layout') {
        type = 'layout';
    }
    else if (nameWithoutExt === 'page') {
        type = 'page';
    }
    else if (relativePath.startsWith('api' + sep()) || relativePath.startsWith('api.')) {
        type = 'api';
    }
    else {
        return null; // Not a route file
    }
    // Parse route segments from path
    const dirPath = dirname(relativePath);
    const segments = [];
    if (dirPath !== '.') {
        const dirParts = dirPath.split(/[\\/]/);
        for (const part of dirParts) {
            segments.push(...parseSegment(part));
        }
    }
    // For API routes with file pattern like api/hello.ts (not page.tsx)
    if (type === 'api' && nameWithoutExt !== 'page') {
        segments.push(...parseSegment(nameWithoutExt));
    }
    // Build route path string
    const routePath = segmentsToRoutePath(segments);
    const params = extractParams(segments);
    return {
        absolutePath,
        relativePath,
        type,
        routePath,
        segments,
        params,
    };
}
/**
 * Parse a path segment into route segments
 */
function parseSegment(part) {
    // Handle [...slug] catch-all
    if (part.startsWith('[...') && part.endsWith(']')) {
        const name = part.slice(4, -1);
        return [{
                type: 'param',
                param: { name, optional: false, rest: true },
            }];
    }
    // Handle [[...slug]] optional catch-all
    if (part.startsWith('[[...') && part.endsWith(']]')) {
        const name = part.slice(5, -2);
        return [{
                type: 'param',
                param: { name, optional: true, rest: true },
            }];
    }
    // Handle [[optional]] optional param
    if (part.startsWith('[[[') && part.endsWith(']]]')) {
        const name = part.slice(3, -3);
        return [{
                type: 'param',
                param: { name, optional: true, rest: false },
            }];
    }
    // Handle [param] dynamic param
    if (part.startsWith('[') && part.endsWith(']')) {
        const name = part.slice(1, -1);
        return [{
                type: 'param',
                param: { name, optional: false, rest: false },
            }];
    }
    // Static segment
    return [{ type: 'static', value: part }];
}
/**
 * Convert segments to route path string
 */
function segmentsToRoutePath(segments) {
    const parts = [];
    for (const segment of segments) {
        if (segment.type === 'static') {
            parts.push(segment.value);
        }
        else if (segment.type === 'param') {
            if (segment.param.rest) {
                parts.push(`*${segment.param.name}`);
            }
            else if (segment.param.optional) {
                parts.push(`:${segment.param.name}?`);
            }
            else {
                parts.push(`:${segment.param.name}`);
            }
        }
    }
    const path = parts.join('/');
    return path === '' ? '/' : `/${path}`;
}
/**
 * Extract route parameters from segments
 */
function extractParams(segments) {
    return segments
        .filter((s) => s.type === 'param')
        .map(s => s.param);
}
/**
 * Find applicable layout IDs for a page
 */
function findLayoutIds(page, layouts) {
    const applicable = layouts.filter(layout => {
        // Layout applies if it's in a parent directory
        const layoutDir = dirname(layout.filePath);
        const pageDir = dirname(page.absolutePath);
        return pageDir.startsWith(layoutDir) || layoutDir === pageDir;
    });
    // Sort by depth (root to deepest)
    applicable.sort((a, b) => a.depth - b.depth);
    return applicable.map(l => l.id);
}
/**
 * Compare route specificity for sorting
 * More specific routes (fewer params, static first) come first
 */
function compareRouteSpecificity(a, b) {
    // Static segments count
    const staticA = a.segments.filter(s => s.type === 'static').length;
    const staticB = b.segments.filter(s => s.type === 'static').length;
    if (staticB !== staticA) {
        return staticB - staticA; // More static segments first
    }
    // Catch-all last
    const restA = a.segments.filter(s => s.type === 'param' && s.param.rest).length;
    const restB = b.segments.filter(s => s.type === 'param' && s.param.rest).length;
    if (restA !== restB) {
        return restA - restB;
    }
    // Required params count
    const requiredParamsA = a.segments.filter(s => s.type === 'param' && !s.param.optional && !s.param.rest).length;
    const requiredParamsB = b.segments.filter(s => s.type === 'param' && !s.param.optional && !s.param.rest).length;
    if (requiredParamsA !== requiredParamsB) {
        return requiredParamsA - requiredParamsB; // Fewer required params first
    }
    // Optional params
    const optionalParamsA = a.segments.filter(s => s.type === 'param' && s.param.optional && !s.param.rest).length;
    const optionalParamsB = b.segments.filter(s => s.type === 'param' && s.param.optional && !s.param.rest).length;
    if (optionalParamsA !== optionalParamsB) {
        return optionalParamsA - optionalParamsB;
    }
    // Non-rest params before rest params
    const nonRestA = a.segments.filter(s => s.type === 'param' && !s.param.rest).length;
    const nonRestB = b.segments.filter(s => s.type === 'param' && !s.param.rest).length;
    if (nonRestB !== nonRestA) {
        return nonRestB - nonRestA;
    }
    return 0;
}
/**
 * Get platform-specific path separator
 */
function sep() {
    return process.platform === 'win32' ? '\\' : '/';
}
/**
 * Generate RouteManifest from scanned files (synchronous version for tests)
 */
export function generateRouteManifestFromFiles(files, options) {
    const layouts = [];
    const pages = [];
    const apis = [];
    for (const file of files) {
        // Normalize path separators to /
        const normalizedPath = file.path.replace(/\\/g, '/');
        const normalizedAppDir = options.appDir.replace(/\\/g, '/');
        const relativePath = normalizedPath.replace(normalizedAppDir, '').replace(/^\//, '');
        const type = file.isLayout ? 'layout' : file.isApi ? 'api' : 'page';
        // Parse segments
        const dirPath = relativePath.includes('/') ? relativePath.split('/').slice(0, -1).join('/') : '.';
        const filename = normalizedPath.split('/').pop() || '';
        const ext = extname(filename);
        const nameWithoutExt = filename.slice(0, -ext.length);
        const segments = [];
        if (dirPath !== '.') {
            const dirParts = dirPath.split(/[\\/]/);
            for (const part of dirParts) {
                segments.push(...parseSegment(part));
            }
        }
        if (type === 'api' && nameWithoutExt !== 'page') {
            segments.push(...parseSegment(nameWithoutExt));
        }
        const routePath = segmentsToRoutePath(segments);
        const params = extractParams(segments);
        const id = relativePath.replace(/\.(tsx?|jsx?|mjs)$/, '');
        if (type === 'layout') {
            layouts.push({
                type: 'layout',
                id,
                segments,
                filePath: file.path,
                depth: segments.filter(s => s.type === 'static').length,
            });
        }
        else if (type === 'api') {
            apis.push({
                type: 'api',
                id,
                path: routePath,
                segments,
                params,
                filePath: file.path,
                methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
            });
        }
        else {
            pages.push({
                type: 'page',
                id,
                path: routePath,
                segments,
                params,
                filePath: file.path,
                layoutIds: [],
            });
        }
    }
    // Update layoutIds for pages
    for (const page of pages) {
        const applicable = layouts.filter(layout => {
            const layoutDir = dirname(layout.filePath);
            const pageDir = dirname(page.filePath);
            return pageDir.startsWith(layoutDir) || layoutDir === pageDir;
        });
        applicable.sort((a, b) => a.depth - b.depth);
        page.layoutIds = applicable.map(l => l.id);
    }
    pages.sort((a, b) => compareRouteSpecificity(a, b));
    apis.sort((a, b) => compareRouteSpecificity(a, b));
    return {
        pages,
        apis,
        layouts,
        version: '1',
        timestamp: Date.now(),
    };
}
