/**
 * Wraps a map of promises to be streamed incrementally
 */
export function defer(promises) {
    const result = {};
    for (const [key, promise] of Object.entries(promises)) {
        result[key] = {
            id: `defer-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            promise
        };
    }
    return result;
}
