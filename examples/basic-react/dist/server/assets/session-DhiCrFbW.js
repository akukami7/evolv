function parseCookies(header) {
  const map = /* @__PURE__ */ new Map();
  if (!header)
    return map;
  const pairs = header.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx < 0)
      continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    map.set(key, decodeURIComponent(val));
  }
  return map;
}
function serializeCookie(name, value, opts = {}) {
  let str = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
  if (opts.httpOnly)
    str += "; HttpOnly";
  if (opts.secure)
    str += "; Secure";
  if (opts.sameSite)
    str += `; SameSite=${opts.sameSite.charAt(0).toUpperCase() + opts.sameSite.slice(1)}`;
  if (opts.path)
    str += `; Path=${opts.path}`;
  if (opts.domain)
    str += `; Domain=${opts.domain}`;
  if (opts.maxAge !== void 0)
    str += `; Max-Age=${opts.maxAge}`;
  if (opts.expires)
    str += `; Expires=${opts.expires.toUTCString()}`;
  return str;
}
function cookies(req) {
  const parsed = parseCookies(req.headers.get("cookie"));
  const pending = /* @__PURE__ */ new Map();
  return {
    get(name) {
      var _a;
      if (pending.has(name)) {
        return (_a = pending.get(name)) == null ? void 0 : _a.value;
      }
      return parsed.get(name);
    },
    set(name, value, opts) {
      pending.set(name, { value, opts });
    },
    delete(name, opts) {
      pending.set(name, { value: "", opts: { ...opts, maxAge: 0, expires: /* @__PURE__ */ new Date(0) } });
    },
    commit(res) {
      for (const [name, { value, opts }] of pending.entries()) {
        res.headers.append("Set-Cookie", serializeCookie(name, value, opts));
      }
      return res;
    }
  };
}
async function sign(value, secret, crypto) {
  const hash = await crypto.hmacSHA256(value, secret);
  const signature = btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${value}.${signature}`;
}
async function verify(value, secret, crypto) {
  const idx = value.lastIndexOf(".");
  if (idx === -1)
    return false;
  const val = value.slice(0, idx);
  const signature = value.slice(idx + 1);
  const expectedHash = await crypto.hmacSHA256(val, secret);
  const expectedSignature = btoa(String.fromCharCode(...new Uint8Array(expectedHash))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return signature === expectedSignature;
}
async function setSignedCookie(api, name, value, secret, crypto, opts) {
  const signed = await sign(value, secret, crypto);
  api.set(name, signed, opts);
}
async function getSignedCookie(api, name, secret, crypto) {
  const val = api.get(name);
  if (!val)
    return void 0;
  const isValid = await verify(val, secret, crypto);
  if (!isValid)
    return void 0;
  return val.slice(0, val.lastIndexOf("."));
}
async function session(req, ctx) {
  var _a;
  const secret = (_a = ctx.env) == null ? void 0 : _a.EVOLV_SESSION_SECRET;
  if (!secret) {
    throw new Error("EVOLV_SESSION_SECRET is required to use sessions");
  }
  const api = cookies(req);
  let payload = {};
  const existing = await getSignedCookie(api, "evolv_session", secret, ctx.crypto);
  if (existing) {
    try {
      payload = JSON.parse(existing);
    } catch {
    }
  }
  let modified = false;
  return {
    get(key) {
      return payload[key];
    },
    set(key, value) {
      payload[key] = value;
      modified = true;
    },
    unset(key) {
      delete payload[key];
      modified = true;
    },
    async commit(res) {
      if (modified) {
        const text = JSON.stringify(payload);
        if (text.length > 4e3) {
          throw new Error("Session payload size limit exceeded (maximum 4000 bytes)");
        }
        await setSignedCookie(api, "evolv_session", text, secret, ctx.crypto, {
          httpOnly: true,
          secure: req.url.startsWith("https:"),
          sameSite: "lax",
          path: "/"
        });
      }
      return api.commit(res);
    }
  };
}
export {
  serializeCookie as a,
  setSignedCookie as b,
  cookies as c,
  sign as d,
  getSignedCookie as g,
  parseCookies as p,
  session as s,
  verify as v
};
