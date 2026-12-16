import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Meta Pixel: az első PageView-t az index.html küldi, ez a komponens
// az SPA-n belüli oldalváltásoknál küld újabbat. Az admin útvonalakon nem mér.
const MetaPixelPageView = () => {
  const location = useLocation();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (location.pathname.startsWith('/soulmind-')) return;
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'PageView');
    }
  }, [location.pathname]);

  return null;
};

export default MetaPixelPageView;
