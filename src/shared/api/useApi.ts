"use client";

import { useCallback, useEffect, useState } from "react";
import learnerApi, { parseApiError } from "@/shared/api/client";

/** Loads GET `url` (relative to /api). Pass null to skip. */
export function useApi<T>(url: string | null) {
  const [state, setState] = useState<{ url: string | null; data: T | null; error: string | null; status: number | null }>(
    { url: null, data: null, error: null, status: null },
  );
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!url) return;
    let active = true;
    setState((s) => ({ ...s, error: null, status: null }));
    learnerApi
      .get<T>(url)
      .then((r) => active && setState({ url, data: r.data, error: null, status: r.status }))
      .catch((e) => {
        if (!active) return;
        const { message, status } = parseApiError(e);
        setState({ url, data: null, error: message, status });
      });
    return () => {
      active = false;
    };
  }, [url, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const fresh = state.url === url;

  return {
    data: fresh ? state.data : null,
    error: fresh ? state.error : null,
    status: fresh ? state.status : null,
    loading: url !== null && (!fresh || (!state.data && !state.error)),
    reload,
  };
}