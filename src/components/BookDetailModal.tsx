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
import { GothicFiligreeDivider, GothicModalArchHeader } from "@/components/GothicOrnaments";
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
  onUpdateSpine: (bookId: string, spineUrl: string | null) => void;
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
  onUpdateSpine,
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
        <DialogContent className="gilded-dialog max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl p-6 text-gilded-ink sm:p-7">
          <GothicModalArchHeader />
          <DialogHeader className="text-left">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex shrink-0 flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={() => setFullCoverOpen(true)}
                  className="shelf-item-shadow h-[176px] w-[118px] cursor-pointer rounded-sm ring-1 ring-gold/45 transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold"
                  aria-label={`View full cover of ${book.title}`}
                >
                  <BookCoverArtwork book={book} record={record} size="detail" />
                </button>
              </div>

              <div className="min-w-0 flex-1 pr-14">
                <DialogTitle className="font-gothic text-2xl leading-snug font-bold tracking-wide text-gilded-ink sm:text-3xl">
                  {book.title}
                </DialogTitle>
                <DialogDescription className="mt-1.5 text-[19px] font-semibold text-gilded-muted">
                  {book.penName ? `${book.author} (as ${book.penName})` : book.author}
                </DialogDescription>
                <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-[18px] text-gilded-muted">
                  <span>Published {book.year}</span>
                  <span className="text-gold/65">•</span>
                  <span>{book.pages} pages</span>
                  {book.series && (
                    <>
                      <span className="text-gold/65">•</span>
                      <span className="font-semibold text-gold">{book.series}</span>
                    </>
                  )}
                </div>
                {record.coverEditionLabel && (
                  <p className="mt-1.5 text-[16px] font-semibold text-gold">
                    Cover shown: {record.coverEditionLabel}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFullCoverOpen(true)}
                    className="gold-control inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[18px] font-bold transition-all hover:brightness-115"
                  >
                    <Eye className="h-5 w-5 text-gold" />
                    View Full Cover
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverPickerOpen(true)}
                    className="gold-control inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[18px] font-bold transition-all hover:brightness-115"
                  >
                    <ImagePlus className="h-5 w-5 text-gold" />
                    Change Edition / Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setScannerOpen(true)}
                    className="gold-control inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[18px] font-bold transition-all hover:brightness-115"
                  >
                    <Barcode className="h-5 w-5 text-gold" />
                    Scan Barcode
                  </button>
                </div>
              </div>
            </div>
          </DialogHeader>

        <GothicFiligreeDivider className="my-1" />

        {/* Edition Status Selector */}
        <section className="mt-2 space-y-2.5">
          <h3 className="font-gothic text-[19px] font-bold tracking-wide text-gold">Edition Status</h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {statusOptions.map((opt) => {
              const active = record.status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateStatus(book.id, opt.value)}
                  className={cn(
                    "flex min-h-[68px] cursor-pointer flex-col items-start justify-center rounded-xl px-4 py-3 text-left transition-all hover:brightness-115",
                    active && opt.value === "first-edition" && "gold-control-active",
                    active && opt.value === "placeholder" && "gold-control-placeholder",
                    active && opt.value === "not-owned" && "gold-control-active",
                    !active && "gold-control opacity-85 hover:opacity-100",
                  )}
                >
                  <span className="flex items-center gap-2 text-[19px] font-bold">
                    {opt.value === "first-edition" && <BookmarkCheck className="h-5 w-5 shrink-0 text-gold" />}
                    {opt.value === "placeholder" && <ShoppingBag className="h-5 w-5 shrink-0 text-gold" />}
                    {opt.value === "not-owned" && <XCircle className="h-5 w-5 shrink-0 text-gold" />}
                    {opt.label}
                  </span>
                  <span className="mt-0.5 text-[15px] text-gilded-muted">{opt.helper}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tap-to-Assign Shelf Menu */}
        <section className="mt-3 space-y-2.5">
          <h3 className="font-gothic text-[19px] font-bold tracking-wide text-gold">
            Place on a Wooden Shelf
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {shelves.map((shelf) => {
              const isHere = currentShelf?.id === shelf.id;
              return (
                <button
                  key={shelf.id}
                  type="button"
                  onClick={() => onAssignShelf(book.id, shelf.id)}
                  className={cn(
                    "inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[18px] font-bold transition-all hover:brightness-115",
                    isHere ? "gold-control-active" : "gold-control",
                  )}
                >
                  {isHere && <Check className="h-5 w-5 shrink-0 text-gold" />}
                  {shelf.name}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onAssignShelf(book.id, null)}
              className={cn(
                "inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[18px] font-bold transition-all hover:brightness-115",
                !currentShelf ? "gold-control-active" : "gold-control",
              )}
            >
              {!currentShelf && <Check className="h-5 w-5 shrink-0 text-gold" />}
              Not on a Shelf
            </button>
          </div>

          {currentShelf && shelfItem && (
            <div className="gilded-recessed-panel mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5">
              <span className="text-[18px] font-semibold text-gilded-ink">
                Spot {shelfItemIndex + 1} of {currentShelf.items.length} on {currentShelf.name}
              </span>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={shelfItemIndex <= 0}
                  onClick={() => onMoveBook(currentShelf.id, shelfItem.id, -1)}
                  className="gold-control inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-[18px] font-bold transition-all hover:brightness-115 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-5 w-5 text-gold" />
                  Move Left
                </button>
                <button
                  type="button"
                  disabled={shelfItemIndex >= currentShelf.items.length - 1}
                  onClick={() => onMoveBook(currentShelf.id, shelfItem.id, 1)}
                  className="gold-control inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-[18px] font-bold transition-all hover:brightness-115 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Move Right
                  <ArrowRight className="h-5 w-5 text-gold" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Large Jacket & Printing Notes Box */}
        <section className="mt-3 space-y-2">
          <label htmlFor="book-notes" className="font-gothic block text-[19px] font-bold tracking-wide text-gold">
            Jacket &amp; Printing Notes
          </label>
          <textarea
            id="book-notes"
            rows={4}
            value={record.notes}
            onChange={(e) => onUpdateNotes(book.id, e.target.value)}
            placeholder="Write publisher, number line, gutter code, dust jacket price, or condition notes here..."
            className="gold-control w-full rounded-xl p-3.5 text-[18px] leading-relaxed text-gilded-ink placeholder:text-gilded-muted/70 focus:outline-none focus:ring-2 focus:ring-gold/60"
          />
        </section>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="gold-control-active min-h-[52px] cursor-pointer rounded-xl px-8 py-2.5 text-[19px] font-bold transition-all hover:brightness-115"
            >
              Done
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Full-Size Front Cover Lightbox */}
      <Dialog open={fullCoverOpen} onOpenChange={setFullCoverOpen}>
        <DialogContent className="gilded-dialog max-h-[94vh] max-w-md overflow-y-auto rounded-2xl p-6 text-center text-gilded-ink sm:p-6">
          <GothicModalArchHeader className="pr-10" />
          <DialogHeader className="pr-10 text-center sm:text-center">
            <DialogTitle className="font-gothic text-2xl font-bold tracking-wide text-gilded-ink">
              {book.title}
            </DialogTitle>
            <DialogDescription className="text-[18px] text-gilded-muted">
              {book.penName ? `${book.author} (as ${book.penName})` : book.author} • {book.year}
            </DialogDescription>
          </DialogHeader>
          <div className="mx-auto my-2 h-[440px] w-[290px] max-w-full sm:h-[480px] sm:w-[316px]">
            <BookCoverArtwork book={book} record={record} size="full" />
          </div>
          <button
            type="button"
            onClick={() => setFullCoverOpen(false)}
            className="gold-control-active mt-2 min-h-[52px] w-full cursor-pointer rounded-xl px-6 py-2.5 text-[19px] font-bold transition-all hover:brightness-115"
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
        onSelectSpine={onUpdateSpine}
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