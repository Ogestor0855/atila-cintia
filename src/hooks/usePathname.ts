import { useCallback, useEffect, useState } from 'react';

/**
 * Roteador SPA leve baseado em History API para suportar `/` e `/adm/*`
 * sem dependências extras nem recarregamento completo da página.
 */
export function usePathname() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string, replace = false) => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname === nextPath) return;
    if (replace) {
      window.history.replaceState({}, '', nextPath);
    } else {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return { pathname, navigate };
}
