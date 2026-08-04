import { useEffect, useState } from 'react';

/**
 * Delays propagating a fast-changing value.
 *
 * Used for the dashboard search box so typing "engineer" fires one request
 * instead of eight.
 */
export function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
