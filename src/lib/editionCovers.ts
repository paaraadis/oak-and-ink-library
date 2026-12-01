import type { BookCatalogEntry } from "@/data/types";

export interface BookEditionOption {
  id: string;
  coverId: number;
  coverUrl: string;
  thumbUrl: string;
  year: number | null;
  publisher: string;
  format: string;
  editionTag: string;
  label: string;
}

function extractYear(rawDate: unknown): number | null {
  if (typeof rawDate !== "string") return null;
  const match = rawDate.match(/\b(19\d{2}|20\d{2})\b/);
  return match ? Number(match[1]) : null;
}

export function classifyEditionTag(
  editionYear: number | null,
  originalYear: number,
  editionName?: string,
): string {
  const cleanName = editionName?.trim();
  if (cleanName && cleanName.length <= 32) return cleanName;
  if (editionYear === null) return "Alternate Edition";
  if (editionYear <= originalYear + 1) return "1st Edition Era";
  if (editionYear <= originalYear + 5) return "Early Printing";
  return "Republication";
}

function isEnglishOrUnspecified(languages: unknown): boolean {
  if (!Array.isArray(languages) || languages.length === 0) return true;
  return languages.some(
    (l) => typeof l === "object" && l !== null && (l as { key?: string }).key === "/languages/eng",
  );
}

export function normalizeEditionFormat(format?: string): string {
  const raw = format?.trim() ?? "";
  if (/paperback|softcover|softback|mass.?market|perfect|\bpb\b/i.test(raw)) return "Paperback";
  if (/hardcover|hardback|\bhb\b|library binding/i.test(raw)) return "Hardcover";
  return raw || "Format not listed";
}

export async function fetchBookEditions(book: BookCatalogEntry): Promise<BookEditionOption[]> {
  const searchAuthor = book.penName ?? book.author;
  const searchParams = new URLSearchParams({
    title: book.title,
    author: searchAuthor,
    limit: "5",
    fields: "key,title,author_name",
  });
  const searchRes = await fetch(`https://openlibrary.org/search.json?${searchParams.toString()}`);
  if (!searchRes.ok) throw new Error("Could not look up editions right now.");
  const searchJson = (await searchRes.json()) as {
    docs?: Array<{ key?: string; title?: string }>;
  };
  const workKey = searchJson.docs?.find((d) => typeof d.key === "string")?.key;
  if (!workKey) return [];

  type EditionEntry = {
    key?: string; covers?: number[]; isbn_13?: string[]; isbn_10?: string[];
    publish_date?: string; publishers?: string[]; physical_format?: string;
    edition_name?: string; languages?: unknown;
  };
  const entries: EditionEntry[] = [];
  for (let offset = 0; offset < 2000; offset += 100) {
    const edRes = await fetch(`https://openlibrary.org${workKey}/editions.json?limit=100&offset=${offset}`);
    if (!edRes.ok) throw new Error("Could not load edition covers right now.");
    const page = (await edRes.json()) as { entries?: EditionEntry[]; size?: number };
    const batch = page.entries ?? [];
    entries.push(...batch);
    if (batch.length < 100 || (page.size !== undefined && entries.length >= page.size)) break;
  }

  const seenEditions = new Set<string>();
  const options: BookEditionOption[] = [];
  for (const entry of entries) {
    if (!isEnglishOrUnspecified(entry.languages)) continue;
    const coverId = entry.covers?.find((c) => typeof c === "number" && c > 0) ?? 0;
    const isbn = entry.isbn_13?.[0] ?? entry.isbn_10?.[0];
    const year = extractYear(entry.publish_date);
    const publisher = entry.publishers?.[0]?.trim() || "Publisher not listed";
    const format = normalizeEditionFormat(entry.physical_format);
    const editionTag = classifyEditionTag(year, book.year, entry.edition_name);
    const id = entry.key ?? [isbn, coverId, year, publisher, format, entry.edition_name].join("|");
    if (seenEditions.has(id)) continue;
    seenEditions.add(id);
    const coverPath = coverId ? `id/${coverId}` : isbn ? `isbn/${isbn}` : "";
    const parts = [year ? String(year) : null, publisher, format].filter(Boolean);
    options.push({
      id, coverId,
      coverUrl: coverPath ? `https://covers.openlibrary.org/b/${coverPath}-L.jpg?default=false` : "",
      thumbUrl: coverPath ? `https://covers.openlibrary.org/b/${coverPath}-M.jpg?default=false` : "",
      year, publisher, format, editionTag, label: parts.join(" • "),
    });
  }

  options.sort((a, b) => {
    if (a.year !== null && b.year !== null) return a.year - b.year;
    if (a.year !== null) return -1;
    if (b.year !== null) return 1;
    return 0;
  });

  return options;
}

export function compressUploadedCover(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please pick an image file (JPG, PNG, or HEIC/WebP)."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that photo."));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") {
        reject(new Error("Could not read that photo."));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("That photo could not be opened as an image."));
      img.onload = () => {
        const maxWidth = 420;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}