import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Barcode,
  BookmarkCheck,
  Check,
  Eye,
  ImagePlus,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import {
  BarcodeScannerModal,
  type ApplyBarcodeEditionPayload,
} from "@/components/BarcodeScannerModal";
import { BookCoverArtwork } from "@/components/BookItem";
import { CoverEditionModal } from "@/components/CoverEditionModal";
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
  onUpdateCover: (bookId: string, coverUrl: string | null, editionLabel?: string) => void;
  onApplyBarcodeEdition: (payload: ApplyBarcodeEditionPayload) => void;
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
  onUpdateCover,
  onApplyBarcodeEdition,
  onAssignShelf,
  onMoveBook,
}: BookDetailModalProps) {
  const [fullCoverOpen, setFullCoverOpen] = useState(false);
  const [coverPickerOpen, setCoverPickerOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    setFullCoverOpen(false);
    setCoverPickerOpen(false);
    setScannerOpen(false);
  }, [book?.id]);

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
    <>
      <Dialog open={Boolean(book)} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto border-2 border-wood-frame bg-card p-5 text-card-foreground sm:p-7">
          <DialogHeader className="text-left">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex shrink-0 flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={() => setFullCoverOpen(true)}
                  className="shelf-item-shadow h-[176px] w-[118px] cursor-pointer transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold"
                  aria-label={`View full cover of ${book.title}`}
                >
                  <BookCoverArtwork book={book} record={record} size="detail" />
                </button>
              </div>

              <div className="min-w-0 flex-1 pr-14">
                <DialogTitle className="font-serif text-2xl leading-snug font-bold text-foreground sm:text-3xl">
                  {book.title}
                </DialogTitle>
                <DialogDescription className="mt-1.5 text-[19px] font-semibold text-foreground/85">
                  {book.penName ? `${book.author} (as ${book.penName})` : book.author}
                </DialogDescription>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[18px] text-muted-foreground">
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
                {record.coverEditionLabel && (
                  <p className="mt-1.5 text-[16px] font-semibold text-primary">
                    Cover shown: {record.coverEditionLabel}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFullCoverOpen(true)}
                    className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border-2 border-wood-frame bg-secondary px-4 py-2 text-[18px] font-bold text-foreground transition-colors hover:bg-accent"
                  >
                    <Eye className="h-5 w-5" />
                    View Full Cover
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverPickerOpen(true)}
                    className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border-2 border-primary bg-background px-4 py-2 text-[18px] font-bold text-foreground transition-colors hover:bg-secondary"
                  >
                    <ImagePlus className="h-5 w-5" />
                    Change Edition / Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setScannerOpen(true)}
                    className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border-2 border-wood-frame bg-background px-4 py-2 text-[18px] font-bold text-foreground transition-colors hover:bg-secondary"
                  >
                    <Barcode className="h-5 w-5" />
                    Scan Barcode
                  </button>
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

      {/* Full-Size Front Cover Lightbox */}
      <Dialog open={fullCoverOpen} onOpenChange={setFullCoverOpen}>
        <DialogContent className="max-h-[94vh] max-w-md overflow-y-auto border-2 border-wood-frame bg-card p-5 text-center sm:p-6">
          <DialogHeader className="text-center">
            <DialogTitle className="font-serif text-2xl font-bold text-foreground">
              {book.title}
            </DialogTitle>
            <DialogDescription className="text-[18px] text-muted-foreground">
              {book.penName ? `${book.author} (as ${book.penName})` : book.author} • {book.year}
            </DialogDescription>
          </DialogHeader>
          <div className="mx-auto my-2 h-[440px] w-[290px] max-w-full sm:h-[480px] sm:w-[316px]">
            <BookCoverArtwork book={book} record={record} size="full" />
          </div>
          <button
            type="button"
            onClick={() => setFullCoverOpen(false)}
            className="mt-2 min-h-[52px] w-full cursor-pointer rounded-xl bg-primary px-6 py-2.5 text-[19px] font-bold text-primary-foreground hover:bg-primary/90"
          >
            Back to Book Details
          </button>
        </DialogContent>
      </Dialog>

      <CoverEditionModal
        open={coverPickerOpen}
        book={book}
        record={record}
        onClose={() => setCoverPickerOpen(false)}
        onSelectCover={onUpdateCover}
      />

      <BarcodeScannerModal
        open={scannerOpen}
        targetBook={book}
        onClose={() => setScannerOpen(false)}
        onApplyEdition={onApplyBarcodeEdition}
      />
    </>
  );
}