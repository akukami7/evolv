import { jsxs, jsx } from "react/jsx-runtime";
import { useState } from "react";
function Counter({ initial = 0 }) {
  const [count, setCount] = useState(initial);
  return /* @__PURE__ */ jsxs("div", { className: "island-counter", children: [
    /* @__PURE__ */ jsx("span", { className: "count-display", children: count }),
    /* @__PURE__ */ jsx(
      "button",
      {
        onClick: () => setCount((c) => c + 1),
        className: "island-btn",
        children: "+"
      }
    ),
    /* @__PURE__ */ jsx(
      "button",
      {
        onClick: () => setCount((c) => c - 1),
        className: "island-btn",
        children: "−"
      }
    )
  ] });
}
export {
  Counter as default
};
