import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { db, subscribe, type ActivityEvent } from "@/mock/store";
import { isApiError } from "@/services/api";
import type { ApiError } from "@/types";

/** Live view of the mock platform state (activity feed, counters). */
export function useLiveActivity(): ActivityEvent[] {
  return useSyncExternalStore(
    (cb) => subscribe(cb),
    () => db.activity,
    () => db.activity,
  );
}

export function useStoreVersion() {
  return useSyncExternalStore(
    (cb) => subscribe(cb),
    () => db.activity.length + db.applications.length + db.consents.length + db.auditLogs.length,
    () => 0,
  );
}

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  reload: () => void;
  refetch: () => void;
}

/** Small data-fetching hook with loading + error + retry states. */
export function useApi<T>(fetcher: () => Promise<T>, deps: unknown[] = []): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [nonce, setNonce] = useState(0);

  const run = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetcher()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setError(isApiError(err) ? err : { status: 500, message: "Unexpected error" });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  useEffect(() => run(), [run]);

  const refresh = () => setNonce((n) => n + 1);
  return { data, loading, error, reload: refresh, refetch: refresh };
}
