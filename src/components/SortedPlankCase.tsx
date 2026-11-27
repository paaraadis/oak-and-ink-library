import { useEffect, useState } from "react";
import { BookItem } from "@/components/BookItem";
import type { BookCatalogEntry, BookUserRecord, ViewMode } from "@/data/types";
import { cn } from "@/lib/utils";

interface SortedPlankCaseProps {
  title: string;
  subtitle?: string;
  books: BookCatalogEntry[];
  records: Record<string, BookUserRecord>;
  viewMode: ViewMode;
  emptyMessage: string;
  onSelectBook: (bookId: string) => void;
}

function computePerRow(width: number, viewMode: ViewMode): number {
  if (viewMode === "spine") {
    if (width < 520) return 6;
    if (width < 820) return 10;
    if (width < 1120) return 14;
    return 18;
  }
  if (width < 480) return 2;
  if (width < 720) return 3;
  if (width < 980) return 4;
  if (width < 1200) return 5;
  return 6;
}

export function SortedPlankCase({
  title,
  subtitle,
  books,
  records,
  viewMode,
  emptyMessage,
  onSelectBook,
}: SortedPlankCaseProps) {
  const [perRow, setPerRow] = useState(() => (viewMode === "spine" ? 10 : 4));

  useEffect(() => {
    const update = () => setPerRow(computePerRow(window.innerWidth, viewMode));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [viewMode]);

  const rows: BookCatalogEntry[][] = [];
  for (let i = 0; i < books.length; i += perRow) {
    rows.push(books.slice(i, i + perRow));
  }

  return (
    <section aria-label={title}>
      <div className="bg-wood-dark/90 px-4 py-3 text-wood-text sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-[21px] font-bold tracking-wide sm:text-[23px]">{title}</h2>
          <span className="text-[18px] opacity-85">
            {books.length} {books.length === 1 ? "book" : "books"}
          </span>
        </div>
        {subtitle && <p className="mt-1 text-[17px] text-wood-text/85">{subtitle}</p>}
      </div>

      {rows.length === 0 ? (
        <>
          <div className="bookcase-bay flex min-h-[170px] items-center justify-center px-6 py-8 text-center text-[19px] text-wood-text/85">
            {emptyMessage}
          </div>
          <div className="wooden-plank-ledge wooden-plank-grain h-7 w-full sm:h-8" />
        </>
      ) : (
        rows.map((rowBooks, rowIdx) => (
          <div key={rowIdx}>
            <div className="bookcase-bay px-4 pt-6 pb-0 sm:px-6">
              <div
                className={cn(
                  "flex flex-wrap items-end justify-center pb-2.5 sm:justify-start",
                  viewMode === "spine" ? "gap-[3px]" : "gap-3 sm:gap-4",
                )}
              >
                {rowBooks.map((book) => (
                  <BookItem
                    key={book.id}
                    book={book}
                    record={records[book.id] ?? { status: "not-owned", notes: "" }}
                    viewMode={viewMode}
                    onSelect={() => onSelectBook(book.id)}
                  />
                ))}
              </div>
            </div>
            <div className="wooden-plank-ledge wooden-plank-grain h-7 w-full sm:h-8" />
          </div>
        ))
      )}
    </section>
  );
}