import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Observer } from 'tailwindcss-intersect';

const IntersectObserver = () => {
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (!active) return;
      try {
        if (typeof window !== 'undefined' && Observer && typeof Observer.restart === 'function') {
          Observer.restart();
        }
      } catch (err) {
        console.warn('IntersectObserver restart failed silently:', err);
      }
    }, 120);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [location.pathname]);

  return null;
};

export default IntersectObserver;
