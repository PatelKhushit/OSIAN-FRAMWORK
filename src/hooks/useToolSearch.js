import { useEffect, useState } from 'react';
import { useDebounce } from './useDebounce.js';
import * as searchApi from '../api/search.api.js';

// Shared by the navbar's inline typeahead and the Cmd+K command palette —
// same endpoint/params/response shape as before, just relocated so both
// consumers share one debounced fetch instead of duplicating it.
export function useToolSearch(query, delay = 300) {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, delay);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults(null);
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    searchApi
      .globalSearch(debouncedQuery)
      .then((res) => {
        if (!cancelled) setResults(res.data);
      })
      .catch(() => {
        if (!cancelled) setResults(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  return { results, loading };
}

export default useToolSearch;
