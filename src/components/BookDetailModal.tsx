import { ArrowLeft, ArrowRight, BookmarkCheck, Check, ShoppingBag, XCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { BookCatalogEntry, BookUserRecord, BookcaseShelf, EditionStatus } from "@/data/types";
import { cn } from "@/lib/utils";

interface BookDetailModalProps {
  book: BookCatalogEntry | null;
  record: BookUserRecord | null;
  shelves: BookcaseShelf[];
  currentShelf: BookcaseShelf | undefined;
  onClose: () => void;
  onUpdateStatus: (bookId: string, status: EditionStatus) => void;
  onUpdateNotes: (bookId: string, notes: string) => void;
  onAssignShelf: (bookId: string, shelfId: string | null) => void;
  onMoveBook: (shelfId: string, itemId: string, direction: -1 | 1) => void;
}

export function BookDetailModal({
  book,
  record,
  shelves,
  currentShelf,
  onClose,
  onUpdateStatus,
  onUpdateNotes,
  onAssignShelf,
  onMoveBook,
}: BookDetailModalProps) {
  if (!book || !record) return null;

  const shelfItemIndex = currentShelf
    ? currentShelf.items.findIndex((i) => i.type === "book" && i.bookId === book.id)
    : -1;
  const shelfItem = currentShelf && shelfItemIndex >= 0 ? currentShelf.items[shelfItemIndex] : undefined;

  const statusOptions: { value: EditionStatus; label: string; helper: string }[] = [
    { value: "first-edition", label: "First Edition", helper: "Shows gold corner ribbon" },
    { value: "placeholder", label: "Placeholder Copy", helper: "Shows on Shopping List" },
    { value: "not-owned", label: "Not Owned", helper: "Not in collection yet" },
  ];

  return (
    <Dialog open={Boolean(book)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto border-2 border-wood-frame bg-card p-5 text-card-foreground sm:p-7">
        <DialogHeader className="text-left">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div
              className={cn(
                "book-cover-texture relative flex h-[156px] w-[108px] shrink-0 flex-col justify-between overflow-hidden rounded-r-md rounded-l-[2px] border border-wood-dark/80 p-2.5 shadow-md",
                book.cloth,
              )}
            >
              <div className="pointer-events-none absolute inset-1.5 rounded-[2px] border border-gold/45" />
              {record.status === "first-edition" && (
                <span className="gold-ribbon-badge absolute top-0 right-0 rounded-bl px-1.5 py-0.5 text-[11px] font-bold">
                  1st
                </span>
              )}
              {record.status === "placeholder" && (
                <span className="absolute top-1.5 left-1.5 rounded border border-placeholder-border bg-placeholder px-1.5 py-0.5 text-[11px] font-bold text-placeholder-foreground">
                  Placeholder
                </span>
              )}
              <span className="relative z-[1] mt-5 line-clamp-3 font-serif text-[14px] leading-tight font-bold">
                {book.title}
              </span>
              <span className="relative z-[1] text-[12px] font-semibold opacity-90">{book.year}</span>
            </div>

            <div className="min-w-0 flex-1 pr-6">
              <DialogTitle className="font-serif text-2xl leading-snug font-bold text-foreground sm:text-3xl">
                {book.title}
              </DialogTitle>
              <DialogDescription className="mt-1.5 text-[19px] font-semibold text-foreground/85">
                {book.penName ? `${book.author} (as ${book.penName})` : book.author}
              </DialogDescription>
              <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[18px] text-muted-foreground">
                <span>Published {book.year}</span>
                <span>•</span>
                <span>{book.pages} pages</span>
                {book.series && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-primary">{book.series}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Edition Status Selector */}
        <section className="mt-2 space-y-2.5">
          <h3 className="text-[19px] font-bold text-foreground">Edition Status</h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {statusOptions.map((opt) => {
              const active = record.status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateStatus(book.id, opt.value)}
                  className={cn(
                    "flex min-h-[68px] cursor-pointer flex-col items-start justify-center rounded-xl border-2 px-4 py-3 text-left transition-colors",
                    active && opt.value === "first-edition" && "border-gold-deep bg-gold/30 text-foreground",
                    active && opt.value === "placeholder" && "border-placeholder-border bg-placeholder text-placeholder-foreground",
                    active && opt.value === "not-owned" && "border-primary bg-primary text-primary-foreground",
                    !active && "border-border bg-background text-foreground hover:bg-secondary",
                  )}
                >
                  <span className="flex items-center gap-2 text-[19px] font-bold">
                    {opt.value === "first-edition" && <BookmarkCheck className="h-5 w-5 shrink-0" />}
                    {opt.value === "placeholder" && <ShoppingBag className="h-5 w-5 shrink-0" />}
                    {opt.value === "not-owned" && <XCircle className="h-5 w-5 shrink-0" />}
                    {opt.label}
                  </span>
                  <span className="mt-0.5 text-[15px] opacity-85">{opt.helper}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tap-to-Assign Shelf Menu */}
        <section className="mt-3 space-y-2.5">
          <h3 className="text-[19px] font-bold text-foreground">Place on a Wooden Shelf</h3>
          <div className="flex flex-wrap gap-2.5">
            {shelves.map((shelf) => {
              const isHere = currentShelf?.id === shelf.id;
              return (
                <button
                  key={shelf.id}
                  type="button"
                  onClick={() => onAssignShelf(book.id, shelf.id)}
                  className={cn(
                    "inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl border-2 px-4 py-2 text-[18px] font-bold transition-colors",
                    isHere
                      ? "border-wood-dark bg-wood-frame text-wood-text"
                      : "border-border bg-background text-foreground hover:bg-secondary",
                  )}
                >
                  {isHere && <Check className="h-5 w-5 shrink-0" />}
                  {shelf.name}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onAssignShelf(book.id, null)}
              className={cn(
                "inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl border-2 px-4 py-2 text-[18px] font-bold transition-colors",
                !currentShelf
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-secondary",
              )}
            >
              {!currentShelf && <Check className="h-5 w-5 shrink-0" />}
              Not on a Shelf
            </button>
          </div>

          {currentShelf && shelfItem && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/70 p-3.5">
              <span className="text-[18px] font-semibold text-foreground">
                Spot {shelfItemIndex + 1} of {currentShelf.items.length} on {currentShelf.name}
              </span>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={shelfItemIndex <= 0}
                  onClick={() => onMoveBook(currentShelf.id, shelfItem.id, -1)}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-lg border-2 border-primary bg-background px-4 py-2 text-[18px] font-bold text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-5 w-5" />
                  Move Left
                </button>
                <button
                  type="button"
                  disabled={shelfItemIndex >= currentShelf.items.length - 1}
                  onClick={() => onMoveBook(currentShelf.id, shelfItem.id, 1)}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-lg border-2 border-primary bg-background px-4 py-2 text-[18px] font-bold text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Move Right
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Large Jacket & Printing Notes Box */}
        <section className="mt-3 space-y-2">
          <label htmlFor="book-notes" className="block text-[19px] font-bold text-foreground">
            Jacket &amp; Printing Notes
          </label>
          <textarea
            id="book-notes"
            rows={4}
            value={record.notes}
            onChange={(e) => onUpdateNotes(book.id, e.target.value)}
            placeholder="Write publisher, number line, gutter code, dust jacket price, or condition notes here..."
            className="w-full rounded-xl border-2 border-input bg-background p-3.5 text-[18px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </section>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[52px] cursor-pointer rounded-xl bg-primary px-8 py-2.5 text-[19px] font-bold text-primary-foreground hover:bg-primary/90"
          >
            Done
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}