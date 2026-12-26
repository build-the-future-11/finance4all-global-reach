import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/** Compose rapid edits before a router render and rebase on browser navigation. */
export function useQueuedSearchParams() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const pending = useRef(new URLSearchParams(location.search));
  const currentLocation = useRef(location);

  useLayoutEffect(() => {
    currentLocation.current = location;
    pending.current = new URLSearchParams(location.search);
  }, [location]);

  const update = useCallback((change: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(pending.current);
    change(next);
    pending.current = next;
    const current = currentLocation.current;
    navigate({ pathname: current.pathname, search: next.toString(), hash: current.hash }, {
      replace: true,
      preventScrollReset: true,
      state: current.state,
    });
  }, [navigate]);

  return [params, update] as const;
}
