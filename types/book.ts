export type CategoryId =
  | "fiction"
  | "non-fiction"
  | "science-fiction"
  | "fantasy"
  | "mystery"
  | "romance"
  | "history"
  | "biography"
  | "business"
  | "technology"
  | "self-development"
  | "children";

export type CoverStyle =
  | "horizon"
  | "grid"
  | "orbit"
  | "crest"
  | "noir"
  | "bloom"
  | "arch"
  | "portrait"
  | "bars"
  | "circuit"
  | "calm"
  | "playful";

export type BookDimensions = {
  /** Height of the book in scene units (metres). */
  height: number;
  /** Cover width in scene units. */
  width: number;
  /** Spine thickness in scene units. */
  depth: number;
};

export type Book = {
  id: string;
  title: string;
  author: string;
  category: CategoryId;
  publicationYear: number;
  description: string;
  price: number;
  rating: number;
  pages: number;
  coverImage: string;
  backCoverImage: string;
  spineImage: string;
  spineColor: string;
  accentColor: string;
  coverStyle: CoverStyle;
  dimensions: BookDimensions;
  featured: boolean;
};

export type Category = {
  id: CategoryId;
  name: string;
  shortName: string;
  tagline: string;
  coverStyle: CoverStyle;
  /** Palette used by the cover generator: [background, mid, accent, ink]. */
  palettes: [string, string, string, string][];
};

export type ViewMode = "wall" | "shelf";
export type LightMode = "off" | "warm" | "rgb";
