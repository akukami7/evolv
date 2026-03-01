import { jsxs, jsx } from "react/jsx-runtime";
function RewrittenPage() {
  return /* @__PURE__ */ jsxs("div", { style: { padding: "2rem", fontFamily: "sans-serif" }, children: [
    /* @__PURE__ */ jsx("h1", { children: "Rewritten Page" }),
    /* @__PURE__ */ jsx("p", { children: "If you see this from the root URL / with a middleware rewrite, it worked!" })
  ] });
}
export {
  RewrittenPage as default
};
