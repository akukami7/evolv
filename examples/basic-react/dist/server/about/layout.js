import { jsxs, jsx } from "react/jsx-runtime";
async function load() {
  return {
    type: "data",
    data: { aboutSectionTitle: "Evolv About Section" }
  };
}
function AboutLayout({ children, data }) {
  return /* @__PURE__ */ jsxs("section", { style: { border: "2px solid #ccc", padding: "1rem", borderRadius: "8px", background: "#fff" }, children: [
    /* @__PURE__ */ jsx("h2", { style: { borderBottom: "1px solid #eee", paddingBottom: "0.5rem" }, children: (data == null ? void 0 : data.aboutSectionTitle) || "About Layout" }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: "1rem" }, children })
  ] });
}
export {
  AboutLayout as default,
  load
};
