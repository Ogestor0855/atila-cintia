import { useEffect, useRef, useState } from 'react';

/**
 * Revela um elemento suavemente (`reveal` -> `reveal-in`) ao entrar na viewport.
 * Respeita automaticamente `prefers-reduced-motion` via CSS.
 */
export function useReveal<T extends HTMLElement>(threshold = 0.14) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -24px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, visible]);

  return { ref, className: visible ? 'reveal reveal-in' : 'reveal' };
}
