import type { HeroMode, Settings } from "@/lib/db/schema";

type HeroSettings = Pick<Settings, "heroMode" | "heroImageKey" | "heroVideoKey" | "heroSlides">;

/** What the admin chose for the hero; before anything was chosen, the video when there is one. */
export function heroModeOf(s: HeroSettings): HeroMode {
  return s.heroMode ?? (s.heroVideoKey ? "video" : "photo");
}

/** The slideshow's photos while none is chosen: the hero photo, then the featured projects' covers. */
export function heroFallbackSlides(s: HeroSettings, featured: { coverKey: string | null }[]): string[] {
  return Array.from(new Set([s.heroImageKey, ...featured.map((p) => p.coverKey)].filter((k): k is string => !!k)));
}

/** The photos the slideshow shows, in order: the chosen ones, else the fallback. */
export function heroSlides(s: HeroSettings, featured: { coverKey: string | null }[]): string[] {
  return s.heroSlides.length > 0 ? s.heroSlides : heroFallbackSlides(s, featured);
}

/** The smaller copy saved beside every uploaded photo (lib/media.ts). */
export const thumbOf = (key: string | null) => (key ? key.replace(/\.(\w+)$/, "-thumb.$1") : null);

/** How many photos slide when none is chosen for a project. */
export const PROJECT_SLIDES = 5;

/**
 * The photos that slide in a project's card and page header: those ticked in the admin, in gallery
 * order; with none ticked, the cover and the next photos in gallery order, five in all.
 */
export function projectSlides(p: { coverKey: string | null; slideKeys: string[] }, photoKeys: string[]): string[] {
  const chosen = photoKeys.filter((k) => p.slideKeys.includes(k));
  if (chosen.length > 0) return chosen;
  return Array.from(new Set([p.coverKey, ...photoKeys].filter((k): k is string => !!k))).slice(0, PROJECT_SLIDES);
}
