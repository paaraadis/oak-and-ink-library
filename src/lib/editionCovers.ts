import type { BookCatalogEntry } from "@/data/types";

export interface BookEditionOption {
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

  const edRes = await fetch(`https://openlibrary.org${workKey}/editions.json?limit=60`);
  if (!edRes.ok) throw new Error("Could not load edition covers right now.");
  const edJson = (await edRes.json()) as {
    entries?: Array<{
      covers?: number[];
      publish_date?: string;
      publishers?: string[];
      physical_format?: string;
      edition_name?: string;
      languages?: unknown;
    }>;
  };

  const seenCoverIds = new Set<number>();
  const options: BookEditionOption[] = [];

  for (const entry of edJson.entries ?? []) {
    if (!isEnglishOrUnspecified(entry.languages)) continue;
    const coverId = entry.covers?.find((c) => typeof c === "number" && c > 0);
    if (!coverId || seenCoverIds.has(coverId)) continue;
    seenCoverIds.add(coverId);

    const year = extractYear(entry.publish_date);
    const publisher = entry.publishers?.[0]?.trim() || "Published Edition";
    const format = entry.physical_format?.trim() || "";
    const editionTag = classifyEditionTag(year, book.year, entry.edition_name);
    const parts = [year ? String(year) : null, publisher, format || null].filter(Boolean);

    options.push({
      coverId,
      coverUrl: `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`,
      thumbUrl: `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`,
      year,
      publisher,
      format,
      editionTag,
      label: parts.join(" • ") || editionTag,
    });
  }

  options.sort((a, b) => {
    if (a.year !== null && b.year !== null) return a.year - b.year;
    if (a.year !== null) return -1;
    if (b.year !== null) return 1;
    return 0;
  });

  return options.slice(0, 24);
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