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
 * The photos that slide in a project's card: those chosen in the admin, in their order; with none
 * chosen, the cover and the next photos in gallery order, five in all.
 */
export function projectSlides(p: { coverKey: string | null; slideKeys: string[] }, photoKeys: string[]): string[] {
  if (p.slideKeys.length > 0) return p.slideKeys;
  return Array.from(new Set([p.coverKey, ...photoKeys].filter((k): k is string => !!k))).slice(0, PROJECT_SLIDES);
}

/** The photos behind the title of a project's page: those chosen for it, else the card's. */
export function projectHeaderSlides(p: { coverKey: string | null; slideKeys: string[]; headerSlideKeys: string[] }, photoKeys: string[]): string[] {
  return p.headerSlideKeys.length > 0 ? p.headerSlideKeys : projectSlides(p, photoKeys);
}

/** The photos of a slideshow saved in Website content (a JSON array of media keys). */
export function contentSlides(value: string | undefined): string[] {
  try {
    const keys: unknown = JSON.parse(value || "[]");
    return Array.isArray(keys) ? keys.filter((k): k is string => typeof k === "string" && !!k) : [];
  } catch {
    return [];
  }
}

/** Seconds per photo saved in Website content, kept within what the admin offers. */
export function contentSeconds(value: string | undefined): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 3 && n <= 20 ? n : 6;
}
