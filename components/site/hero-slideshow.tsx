"use client";

import { useEffect, useRef, useState } from "react";

export type HeroSlide = { src: string; thumb: string | null };

/** Crossfade length; keep in step with .hero-slide in globals.css. */
const FADE_MS = 1200;

/**
 * A slideshow of photos stacked in its box, each fading into the next after `seconds`, with a
 * slow drift while it shows. Used behind the home and project page headers, and in the project
 * cards. It waits while the tab is hidden or the box is off screen; with reduced motion it stays
 * on the first photo. `delay` holds the first change back, so cards side by side take turns.
 */
export function HeroSlideshow({
  slides,
  seconds,
  alt,
  sizes = "100vw",
  priority = true,
  delay = 0,
  className = "",
}: {
  slides: HeroSlide[];
  seconds: number;
  alt: string;
  sizes?: string;
  /** Load the first photo at once (a page header); off for cards further down. */
  priority?: boolean;
  /** Milliseconds added before the first change. */
  delay?: number;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // Photos load as they come up (the first at once, the next one ahead of time).
  const [loaded, setLoaded] = useState(() => new Set([0, 1 % slides.length]));
  const [still, setStill] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setStill(motion.matches);
    const onVisible = () => setHidden(document.hidden);
    onMotion();
    onVisible();
    motion.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisible);
    const seen = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting));
    if (box.current) seen.observe(box.current);
    return () => {
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisible);
      seen.disconnect();
    };
  }, []);

  useEffect(() => {
    if (still || hidden || offscreen || slides.length < 2) return;
    const timer = window.setTimeout(
      () => {
        const next = (active + 1) % slides.length;
        setActive(next);
        setMoved(true);
        setLoaded((prev) => new Set([...prev, next, (next + 1) % slides.length]));
      },
      seconds * 1000 + (moved ? 0 : delay),
    );
    return () => window.clearTimeout(timer);
  }, [active, still, hidden, offscreen, seconds, slides.length, delay, moved]);

  const style = { "--hero-slide-ms": `${seconds * 1000 + FADE_MS + (moved ? 0 : delay)}ms` } as React.CSSProperties;

  return (
    <div ref={box} className={`absolute inset-0 ${className}`} style={style}>
      {slides.map((s, i) =>
        loaded.has(i) ? (
          <div key={s.src} className="hero-slide absolute inset-0" data-active={i === active ? "" : undefined} aria-hidden={i !== active}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.src}
              srcSet={s.thumb ? `${s.thumb} 640w, ${s.src} 1920w` : undefined}
              sizes={s.thumb ? sizes : undefined}
              alt={i === 0 ? alt : ""}
              loading={i === 0 && priority ? "eager" : "lazy"}
              fetchPriority={i === 0 && priority ? "high" : undefined}
              decoding="async"
              className="size-full object-cover"
            />
          </div>
        ) : null,
      )}
    </div>
  );
}
