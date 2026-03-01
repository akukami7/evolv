import { i as invalidateCache } from "../assets/cache-SjeKDbgx.js";
function GET(req) {
  const url = new URL(req.url);
  const path = url.searchParams.get("path");
  const secret = url.searchParams.get("secret");
  if (secret !== process.env.EVOLV_REVALIDATE_SECRET) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }
  if (!path) {
    return new Response(JSON.stringify({ error: "Missing path" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
  invalidateCache(path);
  fetch(new URL(path, req.url).href).catch(() => {
  });
  return new Response(JSON.stringify({ revalidated: true, path }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
}
export {
  GET
};
