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

/** The time per photo a slideshow can have, in seconds, and what a new one starts at. */
export const SLIDE_SECONDS_MIN = 1;
export const SLIDE_SECONDS_MAX = 10;
export const DEFAULT_SLIDE_SECONDS = 4;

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

/**
 * The photos of the "About the project" section: those chosen for it in the admin; else the photo
 * chosen for the section (or the first after the cover) and the next ones, five in all, leaving out
 * the cover and the overview's photo.
 */
export function projectStorySlides(
  p: { coverKey: string | null; storyImageKey: string | null; overviewImageKey: string | null; storySlideKeys: string[] },
  photoKeys: string[],
): string[] {
  if (p.storySlideKeys.length > 0) return p.storySlideKeys;
  const others = photoKeys.filter((k) => k !== p.coverKey && k !== p.overviewImageKey);
  return Array.from(new Set([p.storyImageKey, ...others].filter((k): k is string => !!k))).slice(0, PROJECT_SLIDES);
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

/** Seconds per photo, kept within what the admin offers (a saved value or a number from the database). */
export function slideSeconds(value: string | number | null | undefined): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= SLIDE_SECONDS_MIN && n <= SLIDE_SECONDS_MAX ? n : DEFAULT_SLIDE_SECONDS;
}

/** Seconds per photo saved in Website content. */
export const contentSeconds = (value: string | undefined) => slideSeconds(value);
