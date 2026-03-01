import { jsxs } from "react/jsx-runtime";
const dynamic = "force-dynamic";
async function load({ params }) {
  return {
    type: "data",
    data: {
      slug: params.slug,
      time: (/* @__PURE__ */ new Date()).toISOString()
    }
  };
}
const meta = {
  title: "Blog Post - Evolv"
};
function BlogPost({ data }) {
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("h1", { children: [
      "Blog Post: ",
      data == null ? void 0 : data.slug
    ] }),
    /* @__PURE__ */ jsxs("p", { children: [
      "This page is deeply dynamic. It was rendered at ",
      data == null ? void 0 : data.time,
      "."
    ] })
  ] });
}
export {
  BlogPost as default,
  dynamic,
  load,
  meta
};
