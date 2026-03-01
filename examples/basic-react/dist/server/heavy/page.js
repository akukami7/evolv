import { jsxs, jsx } from "react/jsx-runtime";
import { useMemo } from "react";
function generateHeavyData() {
  return Array.from({ length: 1e4 }).map((_, i) => ({
    id: i,
    value: Math.random().toString(36).substring(7)
  }));
}
function HeavyPage() {
  const data = useMemo(() => generateHeavyData(), []);
  return /* @__PURE__ */ jsxs("div", { style: { padding: "2rem" }, children: [
    /* @__PURE__ */ jsx("h1", { children: "Heavy Component Route" }),
    /* @__PURE__ */ jsx("p", { children: "This route bundles a heavy payload to test route-level code splitting." }),
    /* @__PURE__ */ jsxs("div", { style: { height: "400px", overflowY: "auto", border: "1px solid #ccc" }, children: [
      data.slice(0, 100).map((item) => /* @__PURE__ */ jsxs("div", { children: [
        "Item ",
        item.id,
        ": ",
        item.value
      ] }, item.id)),
      /* @__PURE__ */ jsx("div", { children: "... and 9900 more items" })
    ] })
  ] });
}
export {
  HeavyPage as default
};
