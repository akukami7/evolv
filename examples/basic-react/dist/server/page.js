import { jsxs, jsx } from "react/jsx-runtime";
import { createContext, forwardRef, createElement, useContext, useId } from "react";
const RouterContext = createContext(null);
createContext(null);
function useEvolvRouter() {
  const router = useContext(RouterContext);
  if (!router && typeof window !== "undefined") {
    throw new Error("useEvolvRouter must be used within an Evolv client app");
  }
  return router;
}
const Link = forwardRef(({ href, replace, prefetch = true, children, onClick, ...props }, ref) => {
  const router = useEvolvRouter();
  const handleClick = (e) => {
    onClick == null ? void 0 : onClick(e);
    if (e.defaultPrevented)
      return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
      return;
    }
    const target = e.currentTarget.target;
    if (target && target !== "_self")
      return;
    if (e.currentTarget.hasAttribute("download"))
      return;
    if (!href.startsWith("http") && !href.startsWith("//") && !href.startsWith("mailto:")) {
      e.preventDefault();
      router == null ? void 0 : router.navigate(href, { replace });
    }
  };
  const handleMouseEnter = () => {
    if (prefetch && !href.startsWith("http") && !href.startsWith("//")) {
      router == null ? void 0 : router.prefetch(href);
    }
  };
  return createElement("a", {
    ...props,
    ref: (node) => {
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
      if (node && prefetch && !href.startsWith("http") && !href.startsWith("//")) {
        router == null ? void 0 : router.observe(node, href);
      }
    },
    href,
    onClick: handleClick,
    onMouseEnter: handleMouseEnter
  }, children);
});
Link.displayName = "Link";
const IslandCollectorContext = createContext(null);
function useIslandCollector() {
  return useContext(IslandCollectorContext);
}
function registerIsland(registry, def) {
  if (registry) {
    registry.islands.push(def);
  }
}
function createIsland(loader, options = {}) {
  const { moduleId = "", exportName = "default", hydrate = "load" } = options;
  let ResolvedComponent = null;
  let resolvePromise = null;
  function ensureLoaded() {
    if (ResolvedComponent)
      return Promise.resolve();
    if (!resolvePromise) {
      resolvePromise = loader().then((mod) => {
        ResolvedComponent = mod && typeof mod === "object" && "default" in mod ? mod.default : mod;
      });
    }
    return resolvePromise;
  }
  ensureLoaded();
  function IslandWrapper(props) {
    const reactId = useId();
    const boundaryId = `evolv-island-${reactId.replace(/:/g, "")}`;
    const registry = useIslandCollector();
    registerIsland(registry, {
      id: boundaryId,
      moduleId,
      exportName,
      props,
      hydrate,
      boundaryId
    });
    const inner = ResolvedComponent ? createElement(ResolvedComponent, props) : null;
    return createElement("div", {
      id: boundaryId,
      "data-evolv-island": "",
      "data-island-id": moduleId,
      "data-hydrate": typeof hydrate === "string" ? hydrate : `media:${hydrate.media}`
    }, inner);
  }
  IslandWrapper.displayName = `Island(${moduleId || "anonymous"})`;
  IslandWrapper.__islandLoader = loader;
  IslandWrapper.__islandModuleId = moduleId;
  return IslandWrapper;
}
const Counter = createIsland(
  () => import("./islands/Counter.js"),
  { moduleId: "./islands/Counter", hydrate: "visible" }
);
const ThemeToggle = createIsland(
  () => import("./islands/ThemeToggle.js"),
  { moduleId: "./islands/ThemeToggle", hydrate: "idle" }
);
const meta = {
  title: "Home | Evolv",
  description: "Welcome to Evolv — a full-stack React SSR framework"
};
async function load(_ctx) {
  return {
    type: "data",
    data: {
      message: "Hello from Evolv!",
      features: ["Server-side rendering", "File-system routing", "API routes", "TypeScript", "Islands architecture"]
    }
  };
}
function HomePage({ data }) {
  return /* @__PURE__ */ jsxs("main", { style: { fontFamily: "sans-serif", maxWidth: 640, margin: "4rem auto", padding: "0 1rem" }, children: [
    /* @__PURE__ */ jsx("h1", { children: data.message }),
    /* @__PURE__ */ jsx("ul", { children: data.features.map((f) => /* @__PURE__ */ jsx("li", { children: f }, f)) }),
    /* @__PURE__ */ jsxs("section", { style: { marginTop: "2rem", padding: "1rem", border: "1px solid #ddd", borderRadius: 8 }, children: [
      /* @__PURE__ */ jsx("h2", { children: "Islands Demo" }),
      /* @__PURE__ */ jsx("p", { style: { color: "#666" }, children: "These components are server-rendered as static HTML. Without JS, the buttons are inert. Islands hydrate independently using different strategies." }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: "2rem", flexWrap: "wrap", marginTop: "1rem" }, children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h3", { children: "Counter (hydrate: visible)" }),
          /* @__PURE__ */ jsx(Counter, { initial: 5 })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h3", { children: "Theme Toggle (hydrate: idle)" }),
          /* @__PURE__ */ jsx(ThemeToggle, {})
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("nav", { style: { marginTop: "2rem" }, children: [
      /* @__PURE__ */ jsx(Link, { href: "/", children: "Home" }),
      " · ",
      /* @__PURE__ */ jsx(Link, { href: "/about", children: "About" }),
      " · ",
      /* @__PURE__ */ jsx("a", { href: "/api/hello", children: "API /api/hello" })
    ] })
  ] });
}
export {
  HomePage as default,
  load,
  meta
};
