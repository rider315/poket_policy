import {useCallback, useEffect, useRef, useState} from 'react';

/**
 * Runs an async function and tracks its loading / data / error state.
 *
 * Every screen that reads from the mock API needs the same three states, so
 * they share this hook instead of each keeping their own `useState` trio.
 *
 * `reload` re-runs the request without showing the full-screen spinner again,
 * which is what pull-to-refresh wants.
 */
export interface AsyncState<T> {
  data: T | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  reload: () => void;
}

export function useAsync<T>(
  request: () => Promise<T>,
  deps: ReadonlyArray<unknown> = [],
): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Guards against a late response writing to an unmounted component. */
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // The caller passes the dependency list, mirroring `useCallback` itself.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(request, deps);

  const execute = useCallback(
    async (mode: 'initial' | 'refresh') => {
      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const result = await run();
        if (isMountedRef.current) {
          setData(result);
        }
      } catch (caught) {
        if (isMountedRef.current) {
          setError(
            caught instanceof Error
              ? caught.message
              : 'Something went wrong. Please try again.',
          );
        }
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [run],
  );

  useEffect(() => {
    execute('initial');
  }, [execute]);

  const reload = useCallback(() => {
    execute('refresh');
  }, [execute]);

  return {data, isLoading, isRefreshing, error, reload};
}
