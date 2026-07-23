import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

// Syncs page/limit to the URL query string so filtered/paginated results
// stay shareable and correct on back/forward navigation.
export function usePagination(defaults = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page')) || defaults.page || 1;
  const limit = Number(searchParams.get('limit')) || defaults.limit || 12;

  const setPage = useCallback(
    (nextPage) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('page', String(nextPage));
        return next;
      });
    },
    [setSearchParams]
  );

  return useMemo(() => ({ page, limit, setPage }), [page, limit, setPage]);
}

export default usePagination;
