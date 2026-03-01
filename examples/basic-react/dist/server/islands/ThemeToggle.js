import { jsx } from "react/jsx-runtime";
import { useState, useEffect } from "react";
function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);
  return /* @__PURE__ */ jsx(
    "button",
    {
      onClick: () => setDark((d) => !d),
      className: "island-btn theme-toggle",
      children: dark ? "☀️ Light" : "🌙 Dark"
    }
  );
}
export {
  ThemeToggle as default
};
