import type { BookCatalogEntry, BookUserRecord, ViewMode } from "@/data/types";
import { cn } from "@/lib/utils";

interface BookItemProps {
  book: BookCatalogEntry;
  record: BookUserRecord;
  viewMode: ViewMode;
  onSelect: () => void;
}

export function BookItem({ book, record, viewMode, onSelect }: BookItemProps) {
  const isFirst = record.status === "first-edition";
  const isPlaceholder = record.status === "placeholder";
  const isNotOwned = record.status === "not-owned";
  const authorLabel = book.penName ? `${book.penName}` : book.author;

  if (viewMode === "spine") {
    const spineHeight = Math.min(238, Math.max(176, 168 + Math.round(book.pages / 14)));
    const spineWidth = Math.min(64, Math.max(44, 38 + Math.round(book.pages / 48)));

    return (
      <button
        type="button"
        onClick={onSelect}
        style={{ height: `${spineHeight}px`, width: `${spineWidth}px` }}
        className={cn(
          "shelf-item-shadow book-spine-texture group relative flex shrink-0 cursor-pointer flex-col items-center justify-between overflow-hidden rounded-t-[4px] rounded-b-[2px] border border-wood-dark/70 px-1 py-2 text-center transition-transform duration-150 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold",
          book.cloth,
          isNotOwned && "opacity-75 saturate-50",
        )}
        aria-label={`${book.title} by ${authorLabel}, ${book.year}, ${
          isFirst ? "First Edition" : isPlaceholder ? "Placeholder Copy" : "Not Owned"
        }`}
      >
        {isFirst ? (
          <span
            className="gold-ribbon-badge w-full rounded-[2px] py-0.5 text-[11px] font-bold tracking-wider uppercase"
            title="First Edition"
          >
            1st
          </span>
        ) : (
          <span className="h-[3px] w-4/5 rounded-full bg-gold/65" />
        )}

        <span
          className="my-1 flex-1 overflow-hidden font-serif text-[15px] leading-tight font-bold tracking-wide"
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          {book.title}
        </span>

        {isPlaceholder ? (
          <span className="w-full rounded-[2px] border border-placeholder-border bg-placeholder px-0.5 py-0.5 text-[10px] font-bold text-placeholder-foreground">
            HOLD
          </span>
        ) : (
          <span className="text-[11px] font-semibold opacity-90">{book.year}</span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "shelf-item-shadow book-cover-texture group relative flex h-[222px] w-[148px] shrink-0 cursor-pointer flex-col justify-between overflow-hidden rounded-r-[7px] rounded-l-[3px] border border-wood-dark/80 p-3 text-left transition-transform duration-150 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold sm:h-[236px] sm:w-[158px]",
        book.cloth,
        isNotOwned && "opacity-80 saturate-50",
      )}
      aria-label={`${book.title} by ${authorLabel}, ${book.year}, ${
        isFirst ? "First Edition" : isPlaceholder ? "Placeholder Copy" : "Not Owned"
      }`}
    >
      {/* Decorative Vintage Hardcover Inset Frame */}
      <div className="pointer-events-none absolute inset-2 rounded-[3px] border border-gold/45" />

      {/* Subtle Gold Corner Ribbon for First Editions */}
      {isFirst && (
        <div className="gold-ribbon-badge pointer-events-none absolute top-0 right-0 z-10 rounded-bl-md px-2.5 py-1 text-[13px] font-bold tracking-wide">
          1st Ed.
        </div>
      )}

      {/* Clean Placeholder Tag for Bookstore Upgrades */}
      {isPlaceholder && (
        <div className="pointer-events-none absolute top-2 left-2 z-10 rounded-md border-2 border-placeholder-border bg-placeholder px-2 py-0.5 text-[13px] font-bold text-placeholder-foreground shadow-sm">
          Placeholder
        </div>
      )}

      <div className={cn("relative z-[1] flex flex-col gap-1", (isFirst || isPlaceholder) && "pt-6")}>
        {book.series && (
          <span className="line-clamp-1 text-[12px] font-semibold tracking-wide text-gold uppercase">
            {book.series}
          </span>
        )}
        <h3 className="line-clamp-3 font-serif text-[19px] leading-snug font-bold">
          {book.title}
        </h3>
      </div>

      <div className="relative z-[1] mt-auto border-t border-gold/35 pt-2">
        <p className="line-clamp-1 text-[15px] font-semibold">{authorLabel}</p>
        <div className="mt-0.5 flex items-center justify-between text-[13px] opacity-90">
          <span>{book.year}</span>
          <span>{book.pages} pp.</span>
        </div>
      </div>
    </button>
  );
}