import { useEffect, useRef } from "react";

/**
 * Display type that widens along the font's width axis as it scrolls in. The
 * condensed starting state is applied from here, so without JavaScript (or
 * with reduced motion) the text is simply at its final width.
 */
export default function Stretch({ as: Tag = "h2", className = "", rootMargin = "0px", children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    el.dataset.stretch = "idle";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.stretch = "in";
        observer.disconnect();
      },
      { threshold: 0.35, rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);
  return (
    <Tag ref={ref} className={`display ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
