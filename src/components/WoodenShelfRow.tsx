import { Pencil, Sparkles } from "lucide-react";
import { BookItem } from "@/components/BookItem";
import {
  KnickKnackSvg,
  getKnickKnackLabel,
  getKnickKnackShelfClass,
} from "@/components/KnickKnackArt";
import { BOOK_BY_ID } from "@/data/otherAuthorsBooks";
import { cn } from "@/lib/utils";
import type { BookUserRecord, BookcaseShelf, KnickKnackKind, ShelfItem, ViewMode } from "@/data/types";

interface WoodenShelfRowProps {
  shelf: BookcaseShelf;
  records: Record<string, BookUserRecord>;
  viewMode: ViewMode;
  searchActive: boolean;
  visibleBookIds: Set<string>;
  onSelectBook: (bookId: string) => void;
  onSelectKnickKnack: (
    shelfId: string,
    itemId: string,
    kind: KnickKnackKind,
    customLabel?: string,
    customImageUrl?: string,
  ) => void;
  onAddKnickKnack: (shelf: BookcaseShelf) => void;
  onEditShelf: (shelf: BookcaseShelf) => void;
}

export function WoodenShelfRow({
  shelf,
  records,
  viewMode,
  searchActive,
  visibleBookIds,
  onSelectBook,
  onSelectKnickKnack,
  onAddKnickKnack,
  onEditShelf,
}: WoodenShelfRowProps) {
  const displayItems: ShelfItem[] = searchActive
    ? shelf.items.filter((item) => item.type === "book" && visibleBookIds.has(item.bookId))
    : shelf.items;

  const bookCount = shelf.items.filter((i) => i.type === "book").length;

  return (
    <section className="relative" aria-label={shelf.name}>
      {/* Shelf Header Strip */}
      <div className="shelf-header-wood flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-wood-text sm:px-6">
        <div className="flex items-baseline gap-3">
          <h2 className="font-serif text-[21px] font-bold tracking-wide sm:text-[23px]">
            {shelf.name}
          </h2>
          <span className="text-[17px] opacity-85">
            {bookCount} {bookCount === 1 ? "book" : "books"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onAddKnickKnack(shelf)}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-1.5 rounded-lg border-2 border-gold bg-wood-frame px-3.5 py-1.5 text-[17px] font-bold text-wood-text shadow-sm transition-colors hover:bg-wood-plank"
          >
            <Sparkles className="h-5 w-5 text-gold" />
            Add Knick-Knack
          </button>
          <button
            type="button"
            onClick={() => onEditShelf(shelf)}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-1.5 rounded-lg border border-wood-text/35 bg-wood-dark/90 px-3.5 py-1.5 text-[17px] font-semibold text-wood-text transition-colors hover:bg-wood-frame"
            aria-label={`Edit ${shelf.name}`}
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
        </div>
      </div>

      {/* Recessed Oak Bay with Items Standing Directly on the Wooden Plank */}
      <div className="bookcase-bay px-4 pt-6 pb-0 sm:px-6">
        {displayItems.length === 0 ? (
          <div className="flex min-h-[168px] items-center justify-center pb-6 text-center text-[18px] text-wood-text/80">
            {searchActive
              ? "No matching books on this shelf."
              : "This wooden shelf is empty. Tap any book below to place it here, or add a knick-knack."}
          </div>
        ) : (
          <div
            className={cn(
              "shelf-scroll-strip flex items-end overflow-x-auto pb-1.5 pt-1",
              viewMode === "spine" ? "gap-[4px]" : "gap-3.5 sm:gap-4",
            )}
          >
            {displayItems.map((item) => {
              if (item.type === "knick-knack") {
                const label = getKnickKnackLabel(item.kind, item.customLabel);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onSelectKnickKnack(
                        shelf.id,
                        item.id,
                        item.kind,
                        item.customLabel,
                        item.customImageUrl,
                      )
                    }
                    className={cn(
                      "shelf-trinket-shadow group relative flex shrink-0 cursor-pointer flex-col items-center justify-end rounded-lg px-0.5 pb-0 transition-transform duration-150 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold",
                      viewMode === "spine" && "mx-1",
                    )}
                    aria-label={`${label} — tap to move or remove`}
                    title={`${label} (tap to move or remove)`}
                  >
                    <KnickKnackSvg
                      kind={item.kind}
                      customImageUrl={item.customImageUrl}
                      customLabel={item.customLabel}
                      className={getKnickKnackShelfClass(item.kind)}
                    />
                  </button>
                );
              }
              const book = BOOK_BY_ID[item.bookId];
              if (!book) return null;
              const record = records[book.id] ?? { status: "not-owned", notes: "" };
              return (
                <BookItem
                  key={item.id}
                  book={book}
                  record={record}
                  viewMode={viewMode}
                  onSelect={() => onSelectBook(book.id)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Thick Beveled Wooden Plank Ledge */}
      <div className="wooden-plank-ledge h-7 w-full sm:h-8" />
    </section>
  );
}
