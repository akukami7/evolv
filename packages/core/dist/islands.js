/**
 * Create an empty island registry
 */
export function createIslandRegistry() {
    return { islands: [] };
}
/**
 * Serialize an island registry into a safe JSON string for embedding in HTML.
 * Escapes `</script>` and `<!--` sequences to prevent XSS and parser breakage.
 */
export const MAX_ISLANDS = 100;
export function serializeIslands(registry) {
    if (registry.islands.length > MAX_ISLANDS) {
        if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
            console.warn(`[evolv] Warning: Too many islands (${registry.islands.length}) registered on this page. Maximum recommended is ${MAX_ISLANDS}. Performance impact expected.`);
        }
    }
    const json = JSON.stringify(registry.islands);
    return json
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
}
