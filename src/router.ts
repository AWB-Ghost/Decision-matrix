import { useEffect, useState } from 'react';

export type Route = 'home' | 'today' | 'feed' | 'dashboard' | 'assess' | 'guide';
export const ROUTES: Route[] = ['home', 'today', 'feed', 'dashboard', 'assess', 'guide'];

/** Hash routes, so the site works on any static host and from the single-file build (file://). */
export function parseRoute(hash: string): Route {
  const h = hash.replace(/^#\/?/, '').split('?')[0];
  if (h === 'how') return 'guide';
  return (ROUTES as string[]).includes(h) ? (h as Route) : 'today';
}

/** Query parameters after the route, e.g. #/feed?log=2026-12-10 */
export function routeParams(hash: string = window.location.hash): URLSearchParams {
  const q = hash.indexOf('?');
  return new URLSearchParams(q === -1 ? '' : hash.slice(q + 1));
}

export function navigate(r: Route) {
  if (parseRoute(window.location.hash) === r && window.location.hash) return;
  window.location.hash = `/${r}`;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
