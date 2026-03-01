import { createHmac } from "node:crypto";
import { c, g, p, a, s, b, d, v } from "./session-DhiCrFbW.js";
import { i } from "./cache-SjeKDbgx.js";
const NodeAdapter = {
  crypto: {
    hmacSHA256(data, secret) {
      return createHmac("sha256", secret).update(data).digest();
    }
  }
};
export {
  NodeAdapter,
  c as cookies,
  g as getSignedCookie,
  i as invalidateCache,
  p as parseCookies,
  a as serializeCookie,
  s as session,
  b as setSignedCookie,
  d as sign,
  v as verify
};
