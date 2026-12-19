import type { Language } from "./wedding";

export const images = {
  hero: "/images/hero/wedding-illustration.webp",
  sharing: "/images/hero/share.jpg",
  story: {
    ourJourney: "/images/story/our-journey.webp",
    theProposal: "/images/story/the-proposal.webp",
  },
  firstEncounter: {
    upeksha: "/images/story/first-encounter/upeksha.webp",
    sam: "/images/story/first-encounter/sam.webp",
  },
  venue: "/images/venue/venue.webp",
  galleryFolder: "/images/gallery",
  artwork: {
    roses: "/images/artwork/eternal-roses.webp",
    paper: "/images/artwork/handmade-paper.webp",
    storyPlaceholder: "/images/artwork/story-placeholder.webp",
  },
};

export type GalleryImage = { filename: string; src: string; width: number; height: number };
export type StoryImageKey = "firstEncounter" | keyof typeof images.story;
export type Dimensions = { width: number; height: number };
export type PhotoManifest = {
  gallery: GalleryImage[];
  storyPlaceholders: string[];
  sizes: Record<"venue" | keyof typeof images.story, Dimensions>;
  encounterPortraits: Record<keyof typeof images.firstEncounter, Dimensions | null>;
};

// Optional display captions. Everything in the gallery folder appears without an entry here.
export const galleryCaptions: Record<string, Partial<Record<Language, string>>> = {
  "01.webp": { en: "Upeksha and Sam", si: "උපේක්ෂා සහ සෑම්" },
};
