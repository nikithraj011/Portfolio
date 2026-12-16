let csrf = "";
export const setCsrf = (token) => { csrf = token || csrf; };

/** One helper for every call to Flask. Pass `json` for JSON bodies or `body` (FormData) for uploads. */
export async function api(path, { method = "GET", json, body } = {}) {
  const headers = {};
  const opts = { method, headers, credentials: "same-origin" };
  if (method !== "GET") headers["X-CSRF-Token"] = csrf;
  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(json);
  } else if (body) {
    opts.body = body;
  }
  let res;
  try {
    res = await fetch(path, opts);
  } catch {
    throw new Error("Cannot reach the server. Check that the Flask backend is running.");
  }
  let data = {};
  try { data = await res.json(); } catch { /* non-JSON response */ }
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Request failed (${res.status}).`);
    err.status = res.status;
    err.fields = data.fields;
    throw err;
  }
  return data;
}
