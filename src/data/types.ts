export type EditionStatus = "first-edition" | "placeholder" | "not-owned";

export type ClothTone =
  | "cloth-crimson"
  | "cloth-forest"
  | "cloth-navy"
  | "cloth-ochre"
  | "cloth-plum"
  | "cloth-slate"
  | "cloth-umber"
  | "cloth-teal";

export type KnickKnackKind = "custom";

export type KnickKnackSize = "small" | "medium" | "large" | "xlarge";

export interface CustomTrinket {
  id: string;
  label: string;
  imageUrl: string;
  size?: KnickKnackSize;
}

export interface BookCatalogEntry {
  id: string;
  title: string;
  author: string;
  penName?: string;
  year: number;
  pages: number;
  series?: string;
  cloth: ClothTone;
}

export interface BookUserRecord {
  status: EditionStatus;
  notes: string;
  customCoverUrl?: string;
  customSpineUrl?: string;
  coverEditionLabel?: string;
}

export type ShelfItem =
  | { id: string; type: "book"; bookId: string }
  | {
      id: string;
      type: "knick-knack";
      kind: KnickKnackKind;
      customLabel: string;
      customImageUrl: string;
      size?: KnickKnackSize;
    };

export interface BookcaseShelf {
  id: string;
  name: string;
  items: ShelfItem[];
}

export type ViewMode = "cover" | "spine";

export type SortMode =
  | "shelves"
  | "year-asc"
  | "year-desc"
  | "author"
  | "status"
  | "title";

export interface BookcaseState {
  version: 2;
  shelves: BookcaseShelf[];
  records: Record<string, BookUserRecord>;
  viewMode: ViewMode;
  customTrinkets?: CustomTrinket[];
}