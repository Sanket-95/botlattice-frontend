import { useEffect, useRef } from 'react';

export function useScrollReveal({ threshold = 0.15, staggerDelay = 80 } = {}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const elements = container.querySelectorAll('[data-reveal]');
    if (prefersReduced) {
      elements.forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    elements.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
      el.style.transition = `opacity 0.55s ease ${i * staggerDelay}ms, transform 0.55s ease ${i * staggerDelay}ms`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
            observer.unobserve(el);
          }
        });
      },
      { threshold }
    );

    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [threshold, staggerDelay]);

  return containerRef;
}
