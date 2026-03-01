import { jsxs, jsx } from "react/jsx-runtime";
const dynamic = "force-static";
const revalidate = 30;
async function load() {
  return {
    type: "data",
    data: {
      generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      random: Math.random()
    }
  };
}
const meta = {
  title: "Static Demo - Evolv",
  description: "ISR and SSG Demo"
};
function StaticPage({ data }) {
  return /* @__PURE__ */ jsxs("div", { style: { padding: "2rem", border: "1px dashed #666", background: "#fafafa" }, children: [
    /* @__PURE__ */ jsx("h2", { children: "Static Generation & ISR Demo" }),
    /* @__PURE__ */ jsx("p", { children: "This page is statically generated at build time." }),
    /* @__PURE__ */ jsxs("ul", { children: [
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "Generated At:" }),
        " ",
        data == null ? void 0 : data.generatedAt
      ] }),
      /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("strong", { children: "Random Value:" }),
        " ",
        data == null ? void 0 : data.random
      ] })
    ] }),
    /* @__PURE__ */ jsx("p", { children: "Refresh the page. The time should remain the same for 30 seconds (ISR)." }),
    /* @__PURE__ */ jsxs("p", { children: [
      "You can force revalidation via ",
      /* @__PURE__ */ jsx("code", { children: "/api/revalidate?path=/static&secret=secret" }),
      "."
    ] })
  ] });
}
export {
  StaticPage as default,
  dynamic,
  load,
  meta,
  revalidate
};
