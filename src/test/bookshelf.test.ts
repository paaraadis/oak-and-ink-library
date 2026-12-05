import { describe, expect, it } from "vitest";
import { groupUnplacedBooksByAuthor } from "@/components/UnplacedCatalogShelves";
import { ANNE_RICE_BOOKS } from "@/data/anneRiceBooks";
import { BOOK_COVER_URLS, getSizedCoverUrl } from "@/data/bookCovers";
import { ALL_BOOKS, JOE_HILL_BOOKS, THOMAS_HARRIS_BOOKS } from "@/data/otherAuthorsBooks";
import { STEPHEN_KING_BOOKS, STEPHEN_KING_RELATED_BOOKS } from "@/data/stephenKingBooks";
import { classifyEditionTag } from "@/lib/editionCovers";
import {
  assessBookEdition,
  isValidIsbn,
  matchCatalogBook,
  normalizeIsbn,
} from "@/lib/isbnLookup";
import {
  assignBookToShelf,
  createInitialBookcaseState,
  getFilteredAndSortedBooks,
  moveShelfItem,
  parseBackupJson,
} from "@/lib/storage";

describe("Oak Bookcase catalog and collector logic", () => {
  it("pre-loads complete bibliographies for Stephen King (with Richard Bachman), Joe Hill, and Thomas Harris", () => {
    const bachmanTitles = STEPHEN_KING_BOOKS.filter((b) => b.penName === "Richard Bachman").map(
      (b) => b.title,
    );
    expect(bachmanTitles).toEqual(
      expect.arrayContaining([
        "The Bachman Books",
        "Thinner",
        "The Regulators",
        "Blaze",
      ]),
    );
    expect(JOE_HILL_BOOKS.map((b) => b.title)).toEqual(
      expect.arrayContaining(["Heart-Shaped Box", "Horns", "NOS4A2", "The Fireman"]),
    );
    expect(THOMAS_HARRIS_BOOKS.map((b) => b.title)).toEqual(
      expect.arrayContaining([
        "Black Sunday",
        "Red Dragon",
        "The Silence of the Lambs",
        "Hannibal",
        "Hannibal Rising",
        "Cari Mora",
      ]),
    );
    expect(ANNE_RICE_BOOKS.map((b) => b.title)).toEqual(
      expect.arrayContaining([
        "Interview with the Vampire",
        "The Vampire Lestat",
        "The Witching Hour",
        "The Wolf Gift",
      ]),
    );
    expect(STEPHEN_KING_RELATED_BOOKS.map((b) => b.title)).toEqual(
      expect.arrayContaining([
        "Charlie the Choo-Choo",
        "Hansel and Gretel (with Maurice Sendak)",
        "Creepshow",
        "The Girl Who Loved Tom Gordon: A Pop-Up Book",
      ]),
    );
    expect(new Set(ALL_BOOKS.map((b) => b.id)).size).toBe(ALL_BOOKS.length);
    expect(Object.keys(BOOK_COVER_URLS).length).toBe(ALL_BOOKS.length);
    expect(createInitialBookcaseState().viewMode).toBe("spine");
  });

  it("uses medium Open Library images on shelves and large images only for full-cover view", () => {
    const large = "https://covers.openlibrary.org/b/id/9256043-L.jpg";
    const medium = "https://covers.openlibrary.org/b/id/9256043-M.jpg";
    expect(getSizedCoverUrl(large, "shelf")).toBe(medium);
    expect(getSizedCoverUrl(large, "detail")).toBe(medium);
    expect(getSizedCoverUrl(medium, "full")).toBe(large);
    expect(getSizedCoverUrl(`${large}?default=false`, "shelf")).toBe(`${medium}?default=false`);
    expect(getSizedCoverUrl("data:image/jpeg;base64,abc", "shelf")).toBe("data:image/jpeg;base64,abc");
  });

  it("filters to Placeholders Only for the Shopping List", () => {
    const state = createInitialBookcaseState();
    const placeholders = getFilteredAndSortedBooks(state, "", true, "title");
    expect(placeholders.length).toBeGreaterThan(0);
    for (const book of placeholders) {
      expect(state.records[book.id]?.status).toBe("placeholder");
    }
  });

  it("sorts by Published Year oldest/newest, Author, Edition Status, and Title A-Z", () => {
    const state = createInitialBookcaseState();
    const oldest = getFilteredAndSortedBooks(state, "", false, "year-asc");
    const newest = getFilteredAndSortedBooks(state, "", false, "year-desc");
    expect(oldest[0]?.title).toBe("Carrie");
    expect(newest[0]?.year).toBeGreaterThanOrEqual(2025);

    const byStatus = getFilteredAndSortedBooks(state, "", false, "status");
    expect(state.records[byStatus[0]?.id ?? ""]?.status).toBe("first-edition");

    const bachmanSearch = getFilteredAndSortedBooks(state, "Bachman", false, "year-asc");
    expect(bachmanSearch.length).toBe(4);
  });

  it("assigns books across shelves, moves items left/right, and validates JSON backup round-trip", () => {
    const initial = createInitialBookcaseState();
    const movedShelf = assignBookToShelf(initial, "jh-horns", "shelf-top");
    const topShelf = movedShelf.shelves.find((s) => s.id === "shelf-top");
    const added = topShelf?.items.find((i) => i.type === "book" && i.bookId === "jh-horns");
    expect(added).toBeDefined();

    if (!added) throw new Error("Added shelf book missing");
    const shifted = moveShelfItem(movedShelf, "shelf-top", added.id, -1);
    const updatedTop = shifted.shelves.find((s) => s.id === "shelf-top");
    expect(updatedTop?.items[updatedTop.items.length - 2]?.id).toBe(added.id);

    const restored = parseBackupJson(JSON.stringify(shifted));
    expect(restored).not.toBeNull();
    expect(restored?.shelves.length).toBe(shifted.shelves.length);
    expect(parseBackupJson("not-json")).toBeNull();
  });

  it("classifies edition printings and preserves custom edition/uploaded covers in backup restore", () => {
    expect(classifyEditionTag(1977, 1977)).toBe("1st Edition Era");
    expect(classifyEditionTag(1980, 1977)).toBe("Early Printing");
    expect(classifyEditionTag(2012, 1977)).toBe("Republication");
    expect(classifyEditionTag(1978, 1977, "2nd printing")).toBe("2nd printing");

    const state = createInitialBookcaseState();
    state.records["sk-shining"] = {
      status: "first-edition",
      notes: "1977 Doubleday",
      customCoverUrl: "data:image/jpeg;base64,abc123",
      coverEditionLabel: "My Uploaded Photo",
      customSpineUrl: "data:image/jpeg;base64,spine123",
    };
    const restored = parseBackupJson(JSON.stringify(state));
    expect(restored?.records["sk-shining"]?.customCoverUrl).toBe("data:image/jpeg;base64,abc123");
    expect(restored?.records["sk-shining"]?.coverEditionLabel).toBe("My Uploaded Photo");
    expect(restored?.records["sk-shining"]?.customSpineUrl).toBe("data:image/jpeg;base64,spine123");
  });

  it("separates unplaced books cleanly by author including Anne Rice and Stephen King extras", () => {
    const buckets = groupUnplacedBooksByAuthor(ALL_BOOKS);
    expect(buckets.map((b) => b.heading)).toEqual([
      "Stephen King",
      "Stephen King — Kids Books & Extras",
      "Richard Bachman (Stephen King)",
      "Anne Rice",
      "Joe Hill",
      "Thomas Harris",
    ]);
    expect(buckets[1]?.books.length).toBe(STEPHEN_KING_RELATED_BOOKS.length);
    expect(buckets[2]?.books.length).toBe(4);
    expect(buckets[3]?.books.length).toBe(ANNE_RICE_BOOKS.length);
    expect(buckets[4]?.books.length).toBe(JOE_HILL_BOOKS.length);
    expect(buckets[5]?.books.length).toBe(THOMAS_HARRIS_BOOKS.length);
  });

  it("validates ISBN barcodes, matches catalog titles, and assesses 1st editions vs reprints", () => {
    expect(normalizeIsbn("978-0-385-12167-5")).toBe("9780385121675");
    expect(normalizeIsbn("978006220057052899")).toBe("9780062200570");
    expect(isValidIsbn("9780385121675")).toBe(true);
    expect(isValidIsbn("0670813028")).toBe(true);
    expect(isValidIsbn("9780385121670")).toBe(false);

    expect(matchCatalogBook("The Shining", "Stephen King")?.id).toBe("sk-shining");
    expect(matchCatalogBook("NOS4A2: A Novel", "Joe Hill")?.id).toBe("jh-nos4a2");

    const firstEra = assessBookEdition({
      publishYear: 1977,
      originalYear: 1977,
      editionStatement: "1st ed.",
      format: "Hardcover",
    });
    expect(firstEra.verdict).toBe("likely-first");
    expect(firstEra.suggestedStatus).toBe("first-edition");

    const reprint = assessBookEdition({
      publishYear: 2013,
      originalYear: 1977,
      editionStatement: "",
      format: "Paperback",
    });
    expect(reprint.verdict).toBe("republication");
    expect(reprint.suggestedStatus).toBe("placeholder");
  });

  it("starts with no pre-made knick-knacks and preserves user-uploaded knick-knacks in backups", () => {
    const state = createInitialBookcaseState();
    const hasAnyStarterTrinket = state.shelves.some((s) =>
      s.items.some((i) => i.type === "knick-knack"),
    );
    expect(hasAnyStarterTrinket).toBe(false);

    state.customTrinkets = [
      { id: "t-1", label: "Carrie Funko", imageUrl: "data:image/webp;base64,xyz" },
    ];
    state.shelves[0]?.items.push({
      id: "kk-custom-1",
      type: "knick-knack",
      kind: "custom",
      customLabel: "Carrie Funko",
      customImageUrl: "data:image/webp;base64,xyz",
    });
    const restored = parseBackupJson(JSON.stringify(state));
    expect(restored?.customTrinkets?.[0]?.label).toBe("Carrie Funko");
    expect(
      restored?.shelves[0]?.items.some(
        (i) => i.type === "knick-knack" && i.kind === "custom" && i.customLabel === "Carrie Funko",
      ),
    ).toBe(true);
  });
});

describe("Bachman omnibus migration", () => {
  it("has one collection containing all four stories, not four separate catalog books", () => {
    expect(ALL_BOOKS.find((b) => b.id === "rb-bachman-books")?.series).toBe("Rage • The Long Walk • Roadwork • The Running Man");
    expect(ALL_BOOKS.filter((b) => ["rb-rage", "rb-long-walk", "rb-roadwork", "rb-running-man"].includes(b.id))).toHaveLength(0);
    expect(matchCatalogBook("The Long Walk", "Richard Bachman")?.id).toBe("rb-bachman-books");
  });

  it("preserves saved notes and statuses while deduplicating legacy placements across shelves", () => {
    const restored = parseBackupJson(JSON.stringify({
      version: 2, viewMode: "spine",
      shelves: [
        { id: "a", name: "A", items: [{ id: "1", type: "book", bookId: "rb-rage" }] },
        { id: "b", name: "B", items: [{ id: "2", type: "book", bookId: "rb-long-walk" }] },
      ],
      records: {
        "rb-rage": { status: "placeholder", notes: "Red jacket" },
        "rb-long-walk": { status: "first-edition", notes: "Signed copy" },
      },
    }));
    expect(restored?.shelves.flatMap((s) => s.items)).toEqual([{ id: "1", type: "book", bookId: "rb-bachman-books" }]);
    expect(restored?.records["rb-bachman-books"]?.notes).toBe("Rage: Red jacket\nThe Long Walk: Signed copy");
    expect(restored?.records["rb-bachman-books"]?.status).toBe("first-edition");
  });

  it("persists knick-knack sizes through backup restore and defaults legacy items safely", () => {
    const restored = parseBackupJson(JSON.stringify({
      version: 2,
      viewMode: "spine",
      shelves: [
        {
          id: "s1",
          name: "Top",
          items: [
            { id: "k1", type: "knick-knack", kind: "custom", customLabel: "Mini Boat", customImageUrl: "data:image/png;base64,AA", size: "small" },
            { id: "k2", type: "knick-knack", kind: "custom", customLabel: "Tall Statue", customImageUrl: "data:image/png;base64,BB", size: "xlarge" },
            { id: "k3", type: "knick-knack", kind: "custom", customLabel: "Old Item", customImageUrl: "data:image/png;base64,CC" },
          ],
        },
      ],
      records: {},
      customTrinkets: [
        { id: "t1", label: "Mini Boat", imageUrl: "data:image/png;base64,AA", size: "small" },
      ],
    }));
    const items = restored?.shelves[0]?.items ?? [];
    expect(items[0]?.type === "knick-knack" ? items[0].size : null).toBe("small");
    expect(items[1]?.type === "knick-knack" ? items[1].size : null).toBe("xlarge");
    expect(items[2]?.type === "knick-knack" ? items[2].size : "missing").toBeUndefined();
    expect(restored?.customTrinkets?.[0]?.size).toBe("small");
  });
});
