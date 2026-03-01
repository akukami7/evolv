import { jsx as _jsx } from "react/jsx-runtime";
/**
 * Universal HTML Patch Streaming component.
 * In SSR, immediately renders the fallback inside a boundary.
 * The server streaming implementation later injects `<script>` tags to replace the boundary.
 */
export function Defer({ resolve, fallback, id }) {
    const boundaryId = id || resolve.id;
    // Render a stable container that the server will target via document.getElementById().innerHTML
    return (_jsx("div", { id: boundaryId, "data-defer-boundary": "true", children: fallback }));
}
