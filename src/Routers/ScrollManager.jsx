import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** Scroll window to the top immediately, bypassing smooth CSS scroll for route transitions. */
export function scrollWindowToTop() {
  if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  } catch {
    window.scrollTo(0, 0);
  }
}

/**
 * Manages scroll position on React Router navigation:
 * - Scrolls to top on route changes and same-route link/button navigations.
 * - Preserves scroll position on browser Back/Forward (POP) and in-page filter/pagination query updates.
 * - Respects intentional #hash section anchors.
 */
export default function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const prevLocationRef = useRef(location);

  useEffect(() => {
    const prev = prevLocationRef.current;
    prevLocationRef.current = location;

    if (navigationType === 'POP') return;

    if (location.hash) {
      const targetId = decodeURIComponent(location.hash.slice(1));
      const target = targetId ? document.getElementById(targetId) : null;
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const pathnameChanged = location.pathname !== prev.pathname;
    const clearedCategoryQuery =
      location.pathname === prev.pathname &&
      navigationType === 'PUSH' &&
      location.search === '' &&
      prev.search !== '';
    const samePathSameSearchPush =
      location.pathname === prev.pathname &&
      location.search === prev.search &&
      location.key !== prev.key &&
      navigationType === 'PUSH';

    const currentSearchQuery = new URLSearchParams(location.search).get('q') || '';
    const prevSearchQuery = new URLSearchParams(prev.search).get('q') || '';
    const newSearchSubmitted =
      location.pathname === '/search' &&
      prev.pathname === '/search' &&
      currentSearchQuery !== prevSearchQuery;

    if (pathnameChanged || clearedCategoryQuery || samePathSameSearchPush || newSearchSubmitted) {
      scrollWindowToTop();
    }
  }, [location, navigationType]);

  useEffect(() => {
    const handleDocumentClick = (event) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target?.closest?.('a[href]');
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return;

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      if (
        !url.hash &&
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        scrollWindowToTop();
      }
    };

    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, []);

  return null;
}
