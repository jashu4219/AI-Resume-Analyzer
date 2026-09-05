import { useEffect, useRef, useState } from 'react';

/**
 * Reveal-on-scroll.
 *
 * Returns a ref and a boolean that flips to true the first time the element
 * enters the viewport, then stops observing — reveals should fire once, not
 * flicker every time the user scrolls back and forth.
 *
 * Consumers drive their own transition off `inView`, which keeps the animation
 * co-located with the element instead of hidden in a wrapper component.
 */
export function useInView({ threshold = 0.15, rootMargin = '0px 0px -10% 0px' } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    // No IntersectionObserver (old browser, some test envs) — reveal immediately
    // rather than leaving content invisible forever.
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);

    // Safety net: if the observer never fires (throttled tab, some headless or
    // emulated environments), reveal anyway so content is never stuck invisible.
    const fallback = setTimeout(() => setInView(true), 2500);

    return () => {
      observer.disconnect();
      clearTimeout(fallback);
    };
  }, [threshold, rootMargin]);

  return [ref, inView];
}
