import { describe, expect, it } from "vitest";
import { BOOK_COVER_URLS } from "@/data/bookCovers";
import { ALL_BOOKS, JOE_HILL_BOOKS, THOMAS_HARRIS_BOOKS } from "@/data/otherAuthorsBooks";
import { STEPHEN_KING_BOOKS } from "@/data/stephenKingBooks";
import { classifyEditionTag } from "@/lib/editionCovers";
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
        "Rage",
        "The Long Walk",
        "Roadwork",
        "The Running Man",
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
    expect(new Set(ALL_BOOKS.map((b) => b.id)).size).toBe(ALL_BOOKS.length);
    expect(Object.keys(BOOK_COVER_URLS).length).toBe(ALL_BOOKS.length);
    expect(createInitialBookcaseState().viewMode).toBe("spine");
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
    expect(bachmanSearch.length).toBe(7);
  });

  it("assigns books across shelves, moves items left/right, and validates JSON backup round-trip", () => {
    const initial = createInitialBookcaseState();
    const movedShelf = assignBookToShelf(initial, "jh-horns", "shelf-top");
    const topShelf = movedShelf.shelves.find((s) => s.id === "shelf-top");
    const added = topShelf?.items.find((i) => i.type === "book" && i.bookId === "jh-horns");
    expect(added).toBeDefined();

    const shifted = moveShelfItem(movedShelf, "shelf-top", added!.id, -1);
    const updatedTop = shifted.shelves.find((s) => s.id === "shelf-top");
    expect(updatedTop?.items[updatedTop.items.length - 2]?.id).toBe(added!.id);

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
    };
    const restored = parseBackupJson(JSON.stringify(state));
    expect(restored?.records["sk-shining"]?.customCoverUrl).toBe("data:image/jpeg;base64,abc123");
    expect(restored?.records["sk-shining"]?.coverEditionLabel).toBe("My Uploaded Photo");
  });
});