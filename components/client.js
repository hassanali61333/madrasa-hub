"use client";
import { useCallback, useEffect, useState } from "react";

export async function api(url, method = "GET", data) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: data ? { "Content-Type": "application/json" } : undefined,
      body: data ? JSON.stringify(data) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new Error("server");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && !url.startsWith("/api/auth/")) window.location.href = "/login";
    throw new Error(json.error || "server");
  }
  return json;
}

export function useData(url) {
  const [state, setState] = useState({ url: null, data: null, error: "" });
  const reload = useCallback(
    () => api(url)
      .then((data) => setState({ url, data, error: "" }))
      .catch((e) => setState((s) => ({ url, data: s.url === url ? s.data : null, error: e.message }))),
    [url]
  );
  useEffect(() => { reload(); }, [reload]);
  const fresh = state.url === url;
  return { data: fresh ? state.data : null, error: fresh ? state.error : "", reload };
}
