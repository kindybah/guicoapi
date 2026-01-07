export function createApiClient(getSettings, getAuth) {
  async function request(path, opts = {}) {
    const settings = getSettings();
    const auth = getAuth();

    const baseEnv = (import.meta?.env?.VITE_API_BASE_URL || "").trim();
    const baseSetting = (settings.apiBaseUrl || "").trim();

    // Priority: Settings UI > env var > same-origin
    const baseUrl = (baseSetting || baseEnv || "").replace(/\/$/, "");
    const url = baseUrl ? baseUrl + path : path;

    const headers = {
      "Content-Type": "application/json",
      ...(opts.headers || {})
    };

    if (auth?.token) headers.Authorization = `Bearer ${auth.token}`;

    const res = await fetch(url, { ...opts, headers });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`${res.status} — ${text || res.statusText}`);
    }

    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) return res.json();
    return res.text();
  }

  return {
    get: (p) => request(p),
    post: (p, body) => request(p, { method: "POST", body: JSON.stringify(body) })
  };
}
