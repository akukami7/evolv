const memoryCache = /* @__PURE__ */ new Map();
function invalidateCache(path) {
  memoryCache.delete(path);
}
export {
  invalidateCache as i
};
