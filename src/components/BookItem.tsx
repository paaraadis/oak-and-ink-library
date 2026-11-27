import { useEffect, useState } from "react";
import { BOOK_COVER_URLS } from "@/data/bookCovers";
import type { BookCatalogEntry, BookUserRecord, ViewMode } from "@/data/types";
import { cn } from "@/lib/utils";

interface BookCoverArtworkProps {
  book: BookCatalogEntry;
  record?: BookUserRecord;
  size?: "shelf" | "detail" | "full";
}

export function BookCoverArtwork({ book, record, size = "shelf" }: BookCoverArtworkProps) {
  const coverUrl = BOOK_COVER_URLS[book.id];
  const [imgReady, setImgReady] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgReady(false);
    setImgFailed(false);
  }, [coverUrl]);

  const authorLabel = book.penName ? book.penName : book.author;
  const isFirst = record?.status === "first-edition";
  const isPlaceholder = record?.status === "placeholder";

  return (
    <div
      className={cn(
        "book-cover-texture relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-[7px] rounded-l-[3px] border border-wood-dark/80 text-left",
        book.cloth,
        size === "detail" ? "p-2.5" : size === "full" ? "p-6" : "p-3",
      )}
    >
      {/* Styled vintage hardcover fallback (always underneath so no broken image ever shows) */}
      <div className="pointer-events-none absolute inset-2 rounded-[3px] border border-gold/45" />
      <div
        className={cn(
          "relative z-[1] flex flex-col gap-1",
          size === "shelf" && (isFirst || isPlaceholder) && "pt-6",
          size === "detail" && "pt-5",
        )}
      >
        {book.series && size !== "detail" && (
          <span className="line-clamp-1 text-[12px] font-semibold tracking-wide text-gold uppercase">
            {book.series}
          </span>
        )}
        <span
          className={cn(
            "line-clamp-3 font-serif leading-snug font-bold",
            size === "full" ? "text-3xl" : size === "detail" ? "text-[14px]" : "text-[19px]",
          )}
        >
          {book.title}
        </span>
      </div>

      <div className="relative z-[1] mt-auto border-t border-gold/35 pt-2">
        <p className={cn("line-clamp-1 font-semibold", size === "detail" ? "text-[12px]" : "text-[15px]")}>
          {authorLabel}
        </p>
        {size !== "detail" && (
          <div className="mt-0.5 flex items-center justify-between text-[13px] opacity-90">
            <span>{book.year}</span>
            <span>{book.pages} pp.</span>
          </div>
        )}
      </div>

      {/* Actual published cover artwork layered over fallback once verified */}
      {coverUrl && !imgFailed && (
        <img
          src={coverUrl}
          alt={`${book.title} book cover`}
          loading={size === "shelf" ? "lazy" : "eager"}
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth > 40 && el.naturalHeight > 40) {
              setImgReady(true);
            } else {
              setImgFailed(true);
            }
          }}
          onError={() => setImgFailed(true)}
          className={cn(
            "absolute inset-0 z-[2] h-full w-full object-cover transition-opacity duration-200",
            imgReady ? "opacity-100" : "opacity-0",
          )}
        />
      )}

      {/* Realistic hardcover crease & edge lighting overlay */}
      <div className="book-cover-texture pointer-events-none absolute inset-0 z-[3]" />

      {/* First Edition Gold Corner Ribbon */}
      {isFirst && (
        <div
          className={cn(
            "gold-ribbon-badge pointer-events-none absolute top-0 right-0 z-10 rounded-bl-md font-bold tracking-wide",
            size === "detail" ? "px-1.5 py-0.5 text-[11px]" : "px-2.5 py-1 text-[13px]",
          )}
        >
          {size === "detail" ? "1st" : "1st Ed."}
        </div>
      )}

      {/* Clean Placeholder Tag */}
      {isPlaceholder && (
        <div
          className={cn(
            "pointer-events-none absolute top-2 left-2 z-10 rounded-md border-2 border-placeholder-border bg-placeholder font-bold text-placeholder-foreground shadow-sm",
            size === "detail" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-[13px]",
          )}
        >
          Placeholder
        </div>
      )}
    </div>
  );
}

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
  const authorLast = authorLabel.split(" ").at(-1) ?? authorLabel;

  if (viewMode === "spine") {
    const spineHeight = Math.min(242, Math.max(182, 174 + Math.round(book.pages / 14)));
    const spineWidth = Math.min(66, Math.max(48, 42 + Math.round(book.pages / 48)));

    return (
      <button
        type="button"
        onClick={onSelect}
        style={{ height: `${spineHeight}px`, width: `${spineWidth}px` }}
        className={cn(
          "shelf-item-shadow book-spine-texture group relative flex shrink-0 cursor-pointer flex-col items-center justify-between overflow-hidden rounded-t-[4px] rounded-b-[2px] border border-wood-dark/80 px-1 py-2 text-center transition-transform duration-150 hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold",
          book.cloth,
          isNotOwned && "opacity-80 saturate-50",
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
          <span className="h-[3px] w-4/5 rounded-full bg-gold/60" />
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
          <div className="flex flex-col items-center leading-tight">
            <span className="text-[10px] font-bold tracking-wider uppercase opacity-90">{authorLast}</span>
            <span className="text-[10px] opacity-80">{book.year}</span>
          </div>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "shelf-item-shadow group relative h-[226px] w-[150px] shrink-0 cursor-pointer transition-transform duration-150 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold sm:h-[242px] sm:w-[162px]",
        isNotOwned && "opacity-80 saturate-50",
      )}
      aria-label={`${book.title} by ${authorLabel}, ${book.year}, ${
        isFirst ? "First Edition" : isPlaceholder ? "Placeholder Copy" : "Not Owned"
      }`}
    >
      <BookCoverArtwork book={book} record={record} size="shelf" />
    </button>
  );
}