import { useCallback, useRef, useState } from "react";

export function useRefreshIndicator(refresh: () => Promise<unknown>) {
  const request = useRef(refresh);
  const pending = useRef(false);
  const [refreshing, setRefreshing] = useState(false);
  request.current = refresh;

  const onRefresh = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setRefreshing(true);
    try {
      await request.current();
    } finally {
      pending.current = false;
      setRefreshing(false);
    }
  }, []);

  return { refreshing, onRefresh };
}
