import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Respects both OS prefers-reduced-motion and user's dashboard preference.
 */
export function useReducedMotionPref() {
  const { user } = useAuth();
  const [osReduced, setOsReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event) => setOsReduced(event.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  return osReduced || Boolean(user?.preferences?.reducedMotion);
}
