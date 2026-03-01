import { jsxs, jsx } from "react/jsx-runtime";
function RootLayout({ children }) {
  return /* @__PURE__ */ jsxs("div", { style: { fontFamily: "sans-serif", color: "#333", backgroundColor: "#f9f9f9", minHeight: "100vh", margin: 0 }, children: [
    /* @__PURE__ */ jsx("header", { style: { backgroundColor: "#222", color: "#fff", padding: "1rem" }, children: /* @__PURE__ */ jsxs("nav", { style: { display: "flex", gap: "1rem" }, children: [
      /* @__PURE__ */ jsx("a", { href: "/", style: { color: "#fff", textDecoration: "none" }, children: "Home" }),
      /* @__PURE__ */ jsx("a", { href: "/about", style: { color: "#fff", textDecoration: "none" }, children: "About" }),
      /* @__PURE__ */ jsx("a", { href: "/static", style: { color: "#fff", textDecoration: "none" }, children: "Static Page" }),
      /* @__PURE__ */ jsx("a", { href: "/blog/hello", style: { color: "#fff", textDecoration: "none" }, children: "Blog: Hello" })
    ] }) }),
    /* @__PURE__ */ jsx("main", { style: { padding: "2rem" }, children }),
    /* @__PURE__ */ jsx("footer", { style: { padding: "1rem", borderTop: "1px solid #ccc", marginTop: "2rem", textAlign: "center" }, children: "Evolv Framework © 2026" })
  ] });
}
export {
  RootLayout as default
};
