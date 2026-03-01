import { s as session } from "../assets/session-DhiCrFbW.js";
async function POST(request) {
  const formData = await request.formData();
  const username = formData.get("username");
  const password = formData.get("password");
  if (!username || !password) {
    return new Response(JSON.stringify({ error: "Username and password are required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
  if (password !== "evolv") {
    return new Response(JSON.stringify({ error: "Invalid credentials" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }
  const ctx = {
    url: new URL(request.url),
    env: typeof process !== "undefined" ? process.env : {},
    crypto: (await import("../assets/index-C-tTWTWD.js")).NodeAdapter.crypto
  };
  const sess = await session(request, ctx);
  sess.set("user", { name: username, loggedInAt: (/* @__PURE__ */ new Date()).toISOString() });
  let res = new Response(null, {
    status: 302,
    headers: { Location: "/profile" }
  });
  res = await sess.commit(res);
  return res;
}
export {
  POST
};
