import { Pencil, Plus } from "lucide-react";
import { BookItem } from "@/components/BookItem";
import { KnickKnackSvg, getKnickKnackLabel } from "@/components/KnickKnackArt";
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
  onSelectKnickKnack: (shelfId: string, itemId: string, kind: KnickKnackKind) => void;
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
      <div className="flex flex-wrap items-center justify-between gap-2 bg-wood-dark/90 px-4 py-2.5 text-wood-text sm:px-6">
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
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-gold/60 bg-wood-frame px-3.5 py-1.5 text-[18px] font-bold text-wood-text transition-colors hover:bg-wood-plank"
          >
            <Plus className="h-5 w-5" />
            Add Knick-Knack
          </button>
          <button
            type="button"
            onClick={() => onEditShelf(shelf)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-wood-text/30 bg-wood-dark px-3.5 py-1.5 text-[18px] font-semibold text-wood-text transition-colors hover:bg-wood-frame"
            aria-label={`Edit ${shelf.name}`}
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
        </div>
      </div>

      {/* Recessed Mahogany Bay with Items Standing on the Wooden Plank */}
      <div className="bookcase-bay bookcase-wood px-4 pt-6 pb-0 sm:px-6">
        {displayItems.length === 0 ? (
          <div className="flex min-h-[168px] items-center justify-center pb-6 text-center text-[18px] text-wood-text/80">
            {searchActive
              ? "No matching books on this shelf."
              : "This wooden shelf is empty. Tap any book below to place it here, or add a knick-knack."}
          </div>
        ) : (
          <div
            className={cn(
              "flex items-end overflow-x-auto pb-2.5 pt-1",
              viewMode === "spine" ? "gap-[3px]" : "gap-3.5 sm:gap-4",
            )}
          >
            {displayItems.map((item) => {
              if (item.type === "knick-knack") {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectKnickKnack(shelf.id, item.id, item.kind)}
                    className={cn(
                      "shelf-item-shadow shelf-object-shadow group relative flex shrink-0 cursor-pointer flex-col items-center justify-end rounded-lg p-1 transition-transform duration-150 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold",
                      viewMode === "spine" && "mx-1.5",
                    )}
                    aria-label={`${getKnickKnackLabel(item.kind)} — tap to move or remove`}
                    title={`${getKnickKnackLabel(item.kind)} (tap to move or remove)`}
                  >
                    <KnickKnackSvg
                      kind={item.kind}
                      className={viewMode === "spine" ? "h-[126px] w-[96px]" : "h-[148px] w-[112px]"}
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
      <div className="wooden-plank-ledge wooden-plank-grain shelf-plank-wood h-7 w-full sm:h-8" />
    </section>
  );
}
