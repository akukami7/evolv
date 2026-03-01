import { s as session, c as cookies } from "../assets/session-DhiCrFbW.js";
async function POST(request) {
  const ctx = {
    url: new URL(request.url),
    env: typeof process !== "undefined" ? process.env : {},
    crypto: (await import("../assets/index-C-tTWTWD.js")).NodeAdapter.crypto
  };
  const sess = await session(request, ctx);
  sess.unset("user");
  let res = new Response(null, {
    status: 302,
    headers: { Location: "/login" }
  });
  res = await sess.commit(res);
  const cookieApi = cookies(request);
  cookieApi.delete("evolv_session", { path: "/" });
  res = cookieApi.commit(res);
  return res;
}
export {
  POST
};
