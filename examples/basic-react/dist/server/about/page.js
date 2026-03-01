import { jsxs, jsx } from "react/jsx-runtime";
async function load() {
  return {
    type: "data",
    data: { message: "This is the About Page loaded from SSR" }
  };
}
const meta = {
  title: "About - Evolv",
  description: "About page built with nested layouts"
};
function AboutPage({ data }) {
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx("h3", { children: "About Us" }),
    /* @__PURE__ */ jsx("p", { children: data == null ? void 0 : data.message }),
    /* @__PURE__ */ jsx("p", { children: "This paragraph is part of the About page content, rendered inside the AboutLayout and RootLayout." })
  ] });
}
export {
  AboutPage as default,
  load,
  meta
};
