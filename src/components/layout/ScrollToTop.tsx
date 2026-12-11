import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** New pages start at the top; browser back/forward keeps the previous position. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (type !== 'POP' && !hash) window.scrollTo(0, 0);
  }, [pathname, hash, type]);
  return null;
}
