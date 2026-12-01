import { ALL_BOOKS } from "@/data/otherAuthorsBooks";
import type { BookCatalogEntry, EditionStatus } from "@/data/types";

export type EditionVerdict = "likely-first" | "early-printing" | "republication" | "unknown";

export interface IsbnLookupResult {
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  publishYear: number | null;
  publishDateRaw: string;
  format: string;
  editionStatement: string;
  pages: number | null;
  coverUrl: string | null;
  matchedBook: BookCatalogEntry | null;
  verdict: EditionVerdict;
  verdictTitle: string;
  verdictSummary: string;
  suggestedStatus: EditionStatus;
  editionLabel: string;
}

export function normalizeIsbn(raw: string): string | null {
  const cleaned = raw.replace(/[^0-9Xx]/g, "").toUpperCase();
  if (cleaned.length >= 13 && (cleaned.startsWith("978") || cleaned.startsWith("979"))) {
    return cleaned.slice(0, 13);
  }
  if (cleaned.length === 10) {
    return cleaned;
  }
  if (cleaned.length === 13 && /^\d{13}$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}

export function isValidIsbn(isbn: string): boolean {
  const norm = normalizeIsbn(isbn);
  if (!norm) return false;
  if (norm.length === 13 && /^\d{13}$/.test(norm)) {
    let sum = 0;
    for (let i = 0; i < 12; i += 1) {
      sum += Number(norm[i]) * (i % 2 === 0 ? 1 : 3);
    }
    const check = (10 - (sum % 10)) % 10;
    return check === Number(norm[12]);
  }
  if (norm.length === 10) {
    let sum = 0;
    for (let i = 0; i < 9; i += 1) {
      const d = Number(norm[i]);
      if (Number.isNaN(d)) return false;
      sum += d * (10 - i);
    }
    const last = norm[9] === "X" ? 10 : Number(norm[9]);
    if (Number.isNaN(last)) return false;
    return (sum + last) % 11 === 0;
  }
  return false;
}

function extractYear(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const m = raw.match(/\b(19\d{2}|20\d{2})\b/);
  return m ? Number(m[1]) : null;
}

function normalizeTitleText(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\b(the|a|an|novel|hardcover|paperback|edition)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchCatalogBook(
  title: string,
  author: string,
): BookCatalogEntry | null {
  const cleanTitle = normalizeTitleText(title);
  if (!cleanTitle) return null;
  const cleanAuthor = author.toLowerCase();
  if (["rage", "long walk", "roadwork", "running man"].includes(cleanTitle) && /king|bachman/.test(cleanAuthor)) {
    return ALL_BOOKS.find((book) => book.id === "rb-bachman-books") ?? null;
  }

  let best: BookCatalogEntry | null = null;
  let bestScore = 0;

  for (const book of ALL_BOOKS) {
    const bookTitle = normalizeTitleText(book.title);
    let score = 0;
    if (cleanTitle === bookTitle) {
      score = 100;
    } else if (cleanTitle.startsWith(bookTitle) || bookTitle.startsWith(cleanTitle)) {
      score = 75;
    } else if (cleanTitle.includes(bookTitle) && bookTitle.length >= 4) {
      score = 60;
    }
    if (score === 0) continue;

    const authorTokens = [book.author, book.penName ?? ""]
      .join(" ")
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2);
    if (authorTokens.some((tok) => cleanAuthor.includes(tok))) {
      score += 20;
    }
    if (score > bestScore) {
      bestScore = score;
      best = book;
    }
  }

  return bestScore >= 60 ? best : null;
}

export function assessBookEdition(params: {
  publishYear: number | null;
  originalYear: number | null;
  editionStatement: string;
  format: string;
}): {
  verdict: EditionVerdict;
  verdictTitle: string;
  verdictSummary: string;
  suggestedStatus: EditionStatus;
} {
  const stmt = params.editionStatement.toLowerCase();
  const fmt = params.format.toLowerCase();
  const isPaperback = fmt.includes("paperback") || fmt.includes("mass market");
  const mentionsFirst = /\b(1st|first)\b/.test(stmt) && !/\b(2nd|second|reprint|reissue)\b/.test(stmt);
  const mentionsLater = /\b(reprint|reissue|movie tie-in|anniversary|2nd|3rd|revised|export)\b/.test(stmt);

  if (params.publishYear !== null && params.originalYear !== null) {
    const diff = params.publishYear - params.originalYear;
    if (diff <= 1 && !mentionsLater && !isPaperback) {
      return {
        verdict: "likely-first",
        verdictTitle: "First-Edition Era Printing",
        verdictSummary: `Published in ${params.publishYear}, matching the ${params.originalYear} original release. Double-check the copyright number line and dust jacket price to confirm a true 1st printing.`,
        suggestedStatus: "first-edition",
      };
    }
    if (diff <= 1 && isPaperback) {
      return {
        verdict: "early-printing",
        verdictTitle: "Original-Year Paperback",
        verdictSummary: `Published in ${params.publishYear} as a paperback (matching ${params.originalYear}). Great for paperback originals like Bachman books, or a placeholder if you want the hardcover 1st.`,
        suggestedStatus: "placeholder",
      };
    }
    if (diff > 1 && diff <= 5 && !mentionsLater) {
      return {
        verdict: "early-printing",
        verdictTitle: "Early Printing / Reissue",
        verdictSummary: `Published in ${params.publishYear} (${diff} years after the ${params.originalYear} first edition). Likely an early reprint, book club edition, or paperback release.`,
        suggestedStatus: "placeholder",
      };
    }
    return {
      verdict: "republication",
      verdictTitle: "Later Reprint / Republication",
      verdictSummary: `Published in ${params.publishYear}, ${diff} years after the original ${params.originalYear} release. Good as a reading copy or Placeholder while hunting for a 1st Edition.`,
      suggestedStatus: "placeholder",
    };
  }

  if (mentionsFirst) {
    return {
      verdict: "likely-first",
      verdictTitle: "Edition Listed as First",
      verdictSummary: `The catalog record lists "${params.editionStatement}". Check the copyright page number line to confirm the printing.`,
      suggestedStatus: "first-edition",
    };
  }

  return {
    verdict: "unknown",
    verdictTitle: "Edition Details Found",
    verdictSummary:
      "Check the copyright page inside the front cover (number line or gutter code) to verify whether this copy is a 1st printing.",
    suggestedStatus: "placeholder",
  };
}

interface OpenLibraryIsbnResponse {
  title?: string;
  publishers?: string[];
  publish_date?: string;
  physical_format?: string;
  edition_name?: string;
  number_of_pages?: number;
  covers?: number[];
  works?: Array<{ key?: string }>;
}

interface GoogleBooksResponse {
  items?: Array<{
    volumeInfo?: {
      title?: string;
      authors?: string[];
      publisher?: string;
      publishedDate?: string;
      pageCount?: number;
      printType?: string;
      imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    };
  }>;
}

export async function lookupBookByIsbn(
  rawInput: string,
  forcedBook?: BookCatalogEntry | null,
): Promise<IsbnLookupResult> {
  const isbn = normalizeIsbn(rawInput);
  if (!isbn) {
    throw new Error("Please scan or enter a valid 10-digit or 13-digit ISBN barcode.");
  }

  const [olRes, gbRes] = await Promise.allSettled([
    fetch(`https://openlibrary.org/isbn/${isbn}.json`).then((r) => (r.ok ? r.json() : null)),
    fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`).then((r) =>
      r.ok ? r.json() : null,
    ),
  ]);

  const ol = (olRes.status === "fulfilled" ? olRes.value : null) as OpenLibraryIsbnResponse | null;
  const gbData = (gbRes.status === "fulfilled" ? gbRes.value : null) as GoogleBooksResponse | null;
  const gb = gbData?.items?.[0]?.volumeInfo ?? null;

  if (!ol && !gb) {
    throw new Error(
      `No edition record found for ISBN ${isbn}. Pre-1970s or Book Club editions sometimes lack standard barcodes — you can still pick its cover manually.`,
    );
  }

  const title = ol?.title?.trim() || gb?.title?.trim() || forcedBook?.title || "Unknown Title";
  const author = gb?.authors?.join(", ") || forcedBook?.author || "";
  const publisher =
    ol?.publishers?.[0]?.trim() || gb?.publisher?.trim() || "Publisher not listed";
  const publishDateRaw = ol?.publish_date?.trim() || gb?.publishedDate?.trim() || "";
  const publishYear = extractYear(ol?.publish_date) ?? extractYear(gb?.publishedDate);
  const format = ol?.physical_format?.trim() || "";
  const editionStatement = ol?.edition_name?.trim() || "";
  const pages = ol?.number_of_pages ?? gb?.pageCount ?? null;

  const olCoverId = ol?.covers?.find((c) => typeof c === "number" && c > 0);
  const gbThumb = gb?.imageLinks?.thumbnail?.replace(/^http:\/\//, "https://") ?? null;
  const coverUrl = olCoverId
    ? `https://covers.openlibrary.org/b/id/${olCoverId}-L.jpg`
    : gbThumb;

  const matchedBook = forcedBook ?? matchCatalogBook(title, author);
  const assessment = assessBookEdition({
    publishYear,
    originalYear: matchedBook?.year ?? null,
    editionStatement,
    format,
  });

  const labelParts = [
    publishYear ? String(publishYear) : null,
    publisher !== "Publisher not listed" ? publisher : null,
    format || null,
    `ISBN ${isbn}`,
  ].filter(Boolean);

  return {
    isbn,
    title,
    author: author || matchedBook?.author || "Author not listed",
    publisher,
    publishYear,
    publishDateRaw,
    format,
    editionStatement,
    pages,
    coverUrl,
    matchedBook,
    ...assessment,
    editionLabel: labelParts.join(" • "),
  };
}