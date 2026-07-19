/**
 * hooks/useDebounce.js — returns a value that only updates after `delay` ms
 * of no changes. Perfect for search inputs so we don't hammer the API on
 * every keystroke.
 */

import { useEffect, useState } from 'react';

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
}
