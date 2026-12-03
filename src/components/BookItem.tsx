import { useEffect, useRef, useState } from "react";
import { BOOK_COVER_URLS, getSizedCoverUrl } from "@/data/bookCovers";
import type { BookCatalogEntry, BookUserRecord, ViewMode } from "@/data/types";
import { cn } from "@/lib/utils";

interface BookCoverArtworkProps {
  book: BookCatalogEntry;
  record?: BookUserRecord;
  size?: "shelf" | "detail" | "full";
}

export function BookCoverArtwork({ book, record, size = "shelf" }: BookCoverArtworkProps) {
  const coverUrl = getSizedCoverUrl(record?.customCoverUrl ?? BOOK_COVER_URLS[book.id] ?? "", size);
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgReady, setImgReady] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const el = imgRef.current;
    if (coverUrl && el && el.complete) {
      if (el.naturalWidth > 0 && el.naturalHeight > 40) {
        setImgReady(true);
        setImgFailed(false);
        return;
      }
      if (el.naturalWidth > 0) {
        setImgReady(false);
        setImgFailed(true);
        return;
      }
    }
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
          ref={imgRef}
          src={coverUrl}
          alt={`${book.title} book cover`}
          loading={size === "shelf" ? "lazy" : "eager"}
          decoding="async"
          fetchPriority={size === "full" ? "high" : "auto"}
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth > 0 && el.naturalHeight > 40) {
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

function getSpineDimensions(book: BookCatalogEntry): { height: number; width: number } {
  let hash = 0;
  for (let i = 0; i < book.id.length; i += 1) {
    hash = (hash * 31 + book.id.charCodeAt(i)) % 997;
  }
  const heightJitter = (hash % 24) - 10;
  const baseHeight = 192 + Math.round(book.pages / 22) + heightJitter;
  const height = Math.min(244, Math.max(182, baseHeight));
  const width = Math.min(64, Math.max(44, 40 + Math.round(book.pages / 48)));
  return { height, width };
}

export function BookItem({ book, record, viewMode, onSelect }: BookItemProps) {
  const isFirst = record.status === "first-edition";
  const isPlaceholder = record.status === "placeholder";
  const isNotOwned = record.status === "not-owned";
  const authorLabel = book.penName ? `${book.penName}` : book.author;
  const authorLast = authorLabel.split(" ").at(-1) ?? authorLabel;
  const hasCustomSpine = Boolean(record.customSpineUrl);
  const coverUrl = getSizedCoverUrl(
    record.customSpineUrl ?? record.customCoverUrl ?? BOOK_COVER_URLS[book.id] ?? "",
    "shelf",
  );
  const spineImgRef = useRef<HTMLImageElement>(null);
  const [spineImgReady, setSpineImgReady] = useState(false);
  const [spineImgFailed, setSpineImgFailed] = useState(false);

  useEffect(() => {
    const el = spineImgRef.current;
    if (coverUrl && el && el.complete) {
      if (el.naturalWidth > 0 && el.naturalHeight > 40) {
        setSpineImgReady(true);
        setSpineImgFailed(false);
        return;
      }
      if (el.naturalWidth > 0) {
        setSpineImgReady(false);
        setSpineImgFailed(true);
        return;
      }
    }
    setSpineImgReady(false);
    setSpineImgFailed(false);
  }, [coverUrl]);

  if (viewMode === "spine") {
    const { height: spineHeight, width: spineWidth } = getSpineDimensions(book);

    return (
      <button
        type="button"
        onClick={onSelect}
        style={{ height: `${spineHeight}px`, width: `${spineWidth}px` }}
        className={cn(
          "shelf-item-shadow group relative flex shrink-0 cursor-pointer flex-col items-center justify-between overflow-hidden rounded-t-[4px] rounded-b-[2px] border border-wood-dark/85 px-1 py-2 text-center transition-transform duration-150 hover:-translate-y-2.5 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold",
          book.cloth,
          isNotOwned && "opacity-80 saturate-50",
        )}
        aria-label={`${book.title} by ${authorLabel}, ${book.year}, ${
          isFirst ? "First Edition" : isPlaceholder ? "Placeholder Copy" : "Not Owned"
        }`}
      >
        {/* Uploaded spine photo takes precedence over the artwork-based default. */}
        {coverUrl && !spineImgFailed && (
          <img
            ref={spineImgRef}
            src={coverUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            onLoad={(e) => {
              const el = e.currentTarget;
              if (el.naturalWidth > 0 && el.naturalHeight > 40) {
                setSpineImgReady(true);
              } else {
                setSpineImgFailed(true);
              }
            }}
            onError={() => setSpineImgFailed(true)}
            className={cn(
              "pointer-events-none absolute inset-0 z-[1] h-full w-full transition-opacity duration-200",
              hasCustomSpine ? "object-fill" : "scale-110 object-cover object-center brightness-[0.86] contrast-[1.08]",
              spineImgReady ? "opacity-100" : "opacity-0",
            )}
          />
        )}

        {!hasCustomSpine && <div className="spine-artwork-scrim pointer-events-none absolute inset-0 z-[2]" />}
        {/* Lighting stays subtle over a verified spine photo. */}
        <div className="book-spine-texture pointer-events-none absolute inset-0 z-[3]" />

        {(!hasCustomSpine || !spineImgReady) && (<>
        {isFirst ? (
          <span
            className="gold-ribbon-badge relative z-[4] w-full rounded-[2px] py-0.5 text-[11px] font-bold tracking-wider uppercase"
            title="First Edition"
          >
            1st
          </span>
        ) : (
          <span className="relative z-[4] h-[2px] w-4/5 rounded-full bg-gold/75" />
        )}

        <span
          className="spine-title-shadow relative z-[4] my-1.5 flex-1 overflow-hidden font-serif text-[15px] leading-tight font-bold tracking-wide"
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          {book.title}
        </span>

        {isPlaceholder ? (
          <span className="relative z-[4] w-full rounded-[2px] border border-placeholder-border bg-placeholder px-0.5 py-0.5 text-[10px] font-bold text-placeholder-foreground shadow-sm">
            HOLD
          </span>
        ) : (
          <div className="spine-title-shadow relative z-[4] flex flex-col items-center leading-tight">
            <span className="text-[10px] font-bold tracking-wider uppercase opacity-90">{authorLast}</span>
            <span className="text-[10px] opacity-90">{book.year}</span>
          </div>
        )}
        </>)}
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