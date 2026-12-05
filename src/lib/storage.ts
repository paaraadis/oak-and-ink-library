import { ALL_BOOKS, BOOK_BY_ID } from "@/data/otherAuthorsBooks";
import type {
  BookCatalogEntry,
  BookUserRecord,
  BookcaseShelf,
  BookcaseState,
  CustomTrinket,
  EditionStatus,
  KnickKnackKind,
  KnickKnackSize,
  ShelfItem,
  SortMode,
} from "@/data/types";

export const STORAGE_KEY = "my-oak-bookcase:v1";

const BACHMAN_LEGACY_IDS = new Set(["rb-rage", "rb-long-walk", "rb-roadwork", "rb-running-man"]);
const canonicalBookId = (id: string) => BACHMAN_LEGACY_IDS.has(id) ? "rb-bachman-books" : id;

const VALID_STATUSES: EditionStatus[] = ["first-edition", "placeholder", "not-owned"];
const VALID_KNICK_KNACK_SIZES: KnickKnackSize[] = ["small", "medium", "large", "xlarge"];
const parseKnickKnackSize = (value: unknown): KnickKnackSize | undefined =>
  VALID_KNICK_KNACK_SIZES.includes(value as KnickKnackSize) ? (value as KnickKnackSize) : undefined;

export function createInitialBookcaseState(): BookcaseState {
  return {
    version: 2,
    viewMode: "spine",
    customTrinkets: [],
    shelves: [
      {
        id: "shelf-top",
        name: "Top Shelf",
        items: [
          { id: "bi-1", type: "book", bookId: "sk-carrie" },
          { id: "bi-2", type: "book", bookId: "sk-salems-lot" },
          { id: "bi-3", type: "book", bookId: "sk-shining" },
          { id: "bi-4", type: "book", bookId: "sk-stand" },
        ],
      },
      {
        id: "shelf-middle",
        name: "Middle Shelf",
        items: [
          { id: "bi-5", type: "book", bookId: "sk-it" },
          { id: "bi-6", type: "book", bookId: "sk-pet-sematary" },
          { id: "bi-7", type: "book", bookId: "sk-misery" },
          { id: "bi-8", type: "book", bookId: "rb-bachman-books" },
        ],
      },
      {
        id: "shelf-bottom",
        name: "Bottom Shelf",
        items: [
          { id: "bi-9", type: "book", bookId: "th-red-dragon" },
          { id: "bi-10", type: "book", bookId: "th-silence-lambs" },
          { id: "bi-11", type: "book", bookId: "jh-heart-shaped-box" },
          { id: "bi-12", type: "book", bookId: "jh-nos4a2" },
          { id: "bi-13", type: "book", bookId: "ar-interview-vampire" },
        ],
      },
    ],
    records: {
      "sk-carrie": { status: "placeholder", notes: "Book club edition — still hunting for the 1974 Doubleday 1st with $5.95 jacket price." },
      "sk-salems-lot": { status: "placeholder", notes: "Clean paperback placeholder for now." },
      "sk-shining": { status: "first-edition", notes: "1977 Doubleday first printing, gutter code R49, crisp dust jacket." },
      "sk-stand": { status: "first-edition", notes: "1978 Doubleday first edition, unclipped jacket." },
      "sk-it": { status: "first-edition", notes: "1986 Viking 1st edition, grey boards with black cloth spine." },
      "sk-pet-sematary": { status: "first-edition", notes: "1983 Doubleday 1st edition in Mylar sleeve." },
      "sk-misery": { status: "first-edition", notes: "1987 Viking first printing." },
      "rb-bachman-books": { status: "placeholder", notes: "Contains Rage, The Long Walk, Roadwork, and The Running Man." },
      "th-red-dragon": { status: "placeholder", notes: "Later hardcover reprint — watching estate sales for 1981 Putnam 1st." },
      "th-silence-lambs": { status: "first-edition", notes: "1988 St. Martin's Press first edition, full number line." },
      "jh-heart-shaped-box": { status: "first-edition", notes: "2007 William Morrow 1st printing." },
      "jh-nos4a2": { status: "first-edition", notes: "2013 William Morrow 1st edition with red ribbon marker." },
      "ar-interview-vampire": { status: "placeholder", notes: "Looking for a clean 1976 Knopf first edition with unclipped jacket." },
    },
  };
}

export function getBookRecord(state: BookcaseState, bookId: string): BookUserRecord {
  return state.records[bookId] ?? { status: "not-owned", notes: "" };
}

export function findBookShelf(state: BookcaseState, bookId: string): BookcaseShelf | undefined {
  return state.shelves.find((shelf) =>
    shelf.items.some((item) => item.type === "book" && item.bookId === bookId),
  );
}

export function assignBookToShelf(
  state: BookcaseState,
  bookId: string,
  targetShelfId: string | null,
): BookcaseState {
  const stripped = state.shelves.map((shelf) => ({
    ...shelf,
    items: shelf.items.filter((item) => !(item.type === "book" && item.bookId === bookId)),
  }));
  if (!targetShelfId) {
    return { ...state, shelves: stripped };
  }
  return {
    ...state,
    shelves: stripped.map((shelf) =>
      shelf.id === targetShelfId
        ? {
            ...shelf,
            items: [...shelf.items, { id: `book-${bookId}-${Date.now()}`, type: "book", bookId }],
          }
        : shelf,
    ),
  };
}

export function moveShelfItem(
  state: BookcaseState,
  shelfId: string,
  itemId: string,
  direction: -1 | 1,
): BookcaseState {
  return {
    ...state,
    shelves: state.shelves.map((shelf) => {
      if (shelf.id !== shelfId) return shelf;
      const idx = shelf.items.findIndex((i) => i.id === itemId);
      const nextIdx = idx + direction;
      if (idx < 0 || nextIdx < 0 || nextIdx >= shelf.items.length) return shelf;
      const nextItems = [...shelf.items];
      const current = nextItems[idx];
      const swap = nextItems[nextIdx];
      if (!current || !swap) return shelf;
      nextItems[idx] = swap;
      nextItems[nextIdx] = current;
      return { ...shelf, items: nextItems };
    }),
  };
}

export function loadBookcaseState(): BookcaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialBookcaseState();
    const parsed = parseBackupJson(raw);
    return parsed ?? createInitialBookcaseState();
  } catch {
    return createInitialBookcaseState();
  }
}

export function saveBookcaseState(state: BookcaseState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or restricted browser context
  }
}

export function parseBackupJson(raw: string): BookcaseState | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const obj = data as Record<string, unknown>;
    if (!Array.isArray(obj["shelves"]) || !obj["records"] || typeof obj["records"] !== "object") {
      return null;
    }
    const shelves: BookcaseShelf[] = [];
    let bachmanPlaced = false;
    for (const rawShelf of obj["shelves"]) {
      if (!rawShelf || typeof rawShelf !== "object") continue;
      const s = rawShelf as Record<string, unknown>;
      if (typeof s["id"] !== "string" || typeof s["name"] !== "string" || !Array.isArray(s["items"])) {
        continue;
      }
      const items: ShelfItem[] = [];
      for (const rawItem of s["items"]) {
        if (!rawItem || typeof rawItem !== "object") continue;
        const it = rawItem as Record<string, unknown>;
        if (typeof it["id"] !== "string") continue;
        if (it["type"] === "book" && typeof it["bookId"] === "string" && BOOK_BY_ID[canonicalBookId(it["bookId"])]) {
          const bookId = canonicalBookId(it["bookId"]);
          if (bookId === "rb-bachman-books") {
            if (bachmanPlaced) continue;
            bachmanPlaced = true;
          }
          items.push({ id: it["id"], type: "book", bookId });
        } else if (
          it["type"] === "knick-knack" &&
          it["kind"] === "custom" &&
          typeof it["customImageUrl"] === "string" &&
          (it["customImageUrl"].startsWith("data:image/") ||
            it["customImageUrl"].startsWith("https://"))
        ) {
          const size = parseKnickKnackSize(it["size"]);
          items.push({
            id: it["id"],
            type: "knick-knack",
            kind: "custom",
            customLabel:
              typeof it["customLabel"] === "string" && it["customLabel"].trim()
                ? it["customLabel"].trim()
                : "My Knick-Knack",
            customImageUrl: it["customImageUrl"],
            ...(size ? { size } : {}),
          });
        }
      }
      shelves.push({ id: s["id"], name: s["name"], items });
    }
    const rawRecords = obj["records"] as Record<string, unknown>;
    const records: Record<string, BookUserRecord> = {};
    for (const [bookId, val] of Object.entries(rawRecords)) {
      if (!BOOK_BY_ID[canonicalBookId(bookId)] || !val || typeof val !== "object") continue;
      const rec = val as Record<string, unknown>;
      const status = VALID_STATUSES.includes(rec["status"] as EditionStatus)
        ? (rec["status"] as EditionStatus)
        : "not-owned";
      const notes = typeof rec["notes"] === "string" ? rec["notes"] : "";
      const entry: BookUserRecord = { status, notes };
      if (
        typeof rec["customCoverUrl"] === "string" &&
        (rec["customCoverUrl"].startsWith("https://") ||
          rec["customCoverUrl"].startsWith("data:image/"))
      ) {
        entry.customCoverUrl = rec["customCoverUrl"];
      }
      if (typeof rec["coverEditionLabel"] === "string" && rec["coverEditionLabel"].trim()) {
        entry.coverEditionLabel = rec["coverEditionLabel"].trim();
      }
      if (typeof rec["customSpineUrl"] === "string" &&
          (rec["customSpineUrl"].startsWith("https://") || rec["customSpineUrl"].startsWith("data:image/"))) {
        entry.customSpineUrl = rec["customSpineUrl"];
      }
      const targetId = canonicalBookId(bookId);
      const previous = records[targetId];
      if (BACHMAN_LEGACY_IDS.has(bookId)) {
        const title = { "rb-rage": "Rage", "rb-long-walk": "The Long Walk", "rb-roadwork": "Roadwork", "rb-running-man": "The Running Man" }[bookId];
        // A standalone jacket is not the omnibus jacket; retain its source in notes instead.
        const legacyNote = [entry.notes, entry.customCoverUrl ? `Previous cover: ${entry.customCoverUrl}` : "", entry.coverEditionLabel ?? ""].filter(Boolean).join("\n");
        records[targetId] = {
          ...(previous ?? { status: entry.status, notes: "" }),
          status: previous?.status === "first-edition" || entry.status === "first-edition" ? "first-edition" : previous?.status === "placeholder" || entry.status === "placeholder" ? "placeholder" : "not-owned",
          notes: [previous?.notes, legacyNote ? `${title}: ${legacyNote}` : ""].filter(Boolean).join("\n"),
        };
      } else {
        records[targetId] = { ...entry, notes: [previous?.notes, entry.notes].filter(Boolean).join("\n") };
      }
    }
    const isLegacyV1 = obj["version"] === 1;
    const viewMode = isLegacyV1
      ? "spine"
      : obj["viewMode"] === "cover"
        ? "cover"
        : "spine";
    const customTrinkets: CustomTrinket[] = [];
    if (Array.isArray(obj["customTrinkets"])) {
      for (const rawTrinket of obj["customTrinkets"]) {
        if (!rawTrinket || typeof rawTrinket !== "object") continue;
        const t = rawTrinket as Record<string, unknown>;
        if (
          typeof t["id"] === "string" &&
          typeof t["label"] === "string" &&
          t["label"].trim() &&
          typeof t["imageUrl"] === "string" &&
          (t["imageUrl"].startsWith("data:image/") || t["imageUrl"].startsWith("https://"))
        ) {
          const size = parseKnickKnackSize(t["size"]);
          customTrinkets.push({
            id: t["id"],
            label: t["label"].trim(),
            imageUrl: t["imageUrl"],
            ...(size ? { size } : {}),
          });
        }
      }
    }
    return { version: 2, shelves, records, viewMode, customTrinkets };
  } catch {
    return null;
  }
}

export function matchesBookQuery(
  book: BookCatalogEntry,
  record: BookUserRecord,
  query: string,
  placeholdersOnly: boolean,
): boolean {
  if (placeholdersOnly && record.status !== "placeholder") return false;
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;
  const haystack = [
    book.title,
    book.author,
    book.penName ?? "",
    book.series ?? "",
    String(book.year),
    record.notes,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(trimmed);
}

const STATUS_RANK: Record<EditionStatus, number> = {
  "first-edition": 0,
  placeholder: 1,
  "not-owned": 2,
};

export function getFilteredAndSortedBooks(
  state: BookcaseState,
  query: string,
  placeholdersOnly: boolean,
  sortMode: SortMode,
): BookCatalogEntry[] {
  const filtered = ALL_BOOKS.filter((book) =>
    matchesBookQuery(book, getBookRecord(state, book.id), query, placeholdersOnly),
  );
  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortMode === "year-asc") return a.year - b.year || a.title.localeCompare(b.title);
    if (sortMode === "year-desc") return b.year - a.year || a.title.localeCompare(b.title);
    if (sortMode === "author") {
      const authDiff = a.author.localeCompare(b.author);
      if (authDiff !== 0) return authDiff;
      return a.year - b.year;
    }
    if (sortMode === "status") {
      const rankDiff =
        STATUS_RANK[getBookRecord(state, a.id).status] -
        STATUS_RANK[getBookRecord(state, b.id).status];
      if (rankDiff !== 0) return rankDiff;
      return a.title.localeCompare(b.title);
    }
    return a.title.localeCompare(b.title);
  });
  return sorted;
}