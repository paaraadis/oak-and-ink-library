import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchBookEditions, normalizeEditionFormat } from "@/lib/editionCovers";
import { STEPHEN_KING_BOOKS } from "@/data/stephenKingBooks";

afterEach(() => vi.unstubAllGlobals());

describe("Paperback edition visibility", () => {
  it("recognizes paperback formats including mass-market and softcover", () => {
    expect(normalizeEditionFormat("Mass Market Paperback")).toBe("Paperback");
    expect(normalizeEditionFormat("Softcover")).toBe("Paperback");
    expect(normalizeEditionFormat("Perfect Paperback")).toBe("Paperback");
    expect(normalizeEditionFormat("Hardback")).toBe("Hardcover");
  });

  it("keeps paperback editions sharing a hardcover cover and loads beyond the first page", async () => {
    const book = STEPHEN_KING_BOOKS.find((entry) => entry.id === "sk-shining");
    if (!book) throw new Error("Missing The Shining");
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes("search.json")) return { ok: true, json: async () => ({ docs: [{ key: "/works/OL1W" }] }) };
      if (url.includes("offset=0")) return {
        ok: true,
        json: async () => ({ size: 102, entries: Array.from({ length: 100 }, (_, i) => ({
          key: `/books/OL${i}M`, covers: [123], publish_date: "1977", physical_format: "Hardcover",
        })) }),
      };
      return { ok: true, json: async () => ({ size: 102, entries: [
        { key: "/books/PB1", covers: [123], publish_date: "1978", physical_format: "Mass Market Paperback" },
        { key: "/books/PB2", isbn_10: ["0450040186"], publish_date: "1980", physical_format: "Softcover" },
      ] }) };
    });
    vi.stubGlobal("fetch", fetchMock);
    const editions = await fetchBookEditions(book);
    expect(editions).toHaveLength(102);
    expect(editions.filter((edition) => edition.format === "Paperback").map((edition) => edition.id)).toEqual(["/books/PB1", "/books/PB2"]);
    expect(editions.find((edition) => edition.id === "/books/PB2")?.coverUrl).toBe("https://covers.openlibrary.org/b/isbn/0450040186-L.jpg?default=false");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});