import { useCallback, useEffect, useRef } from 'react';

/**
 * Tracks in-flight AbortControllers, aborts them on unmount, and exposes
 * `run(fn)` where `fn` receives the latest AbortSignal. Prevents the
 * "setState after unmount" warnings and stale-response races from the
 * original page scripts.
 */
export function useAbortableRequest() {
  const controllerRef = useRef(null);

  const abort = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);

  const run = useCallback(async (fn) => {
    abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      return await fn(controller.signal);
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  }, [abort]);

  useEffect(() => abort, [abort]);

  return { run, abort };
}

export default useAbortableRequest;
