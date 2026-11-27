import { useEffect, useRef, useState } from "react";
import { Camera, Check, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { BookCatalogEntry, BookUserRecord } from "@/data/types";
import {
  compressUploadedCover,
  fetchBookEditions,
  type BookEditionOption,
} from "@/lib/editionCovers";
import { cn } from "@/lib/utils";

interface CoverEditionModalProps {
  open: boolean;
  book: BookCatalogEntry;
  record: BookUserRecord;
  onClose: () => void;
  onSelectCover: (bookId: string, coverUrl: string | null, editionLabel?: string) => void;
}

type EditionFilter = "all" | "early" | "reissue";

export function CoverEditionModal({
  open,
  book,
  record,
  onClose,
  onSelectCover,
}: CoverEditionModalProps) {
  const [editions, setEditions] = useState<BookEditionOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<EditionFilter>("all");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    setFilter("all");

    fetchBookEditions(book)
      .then((list) => {
        if (!cancelled) setEditions(list);
      })
      .catch(() => {
        if (!cancelled) {
          setEditions([]);
          setError("Could not load edition covers right now — you can still upload your own photo above.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, book]);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressUploadedCover(file);
      onSelectCover(book.id, compressed, "My Uploaded Photo");
      toast.success("Your photo is now saved on this book's cover and spine.");
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not read that photo.";
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const visibleEditions = editions.filter((ed) => {
    if (filter === "early") return ed.year !== null && ed.year <= book.year + 5;
    if (filter === "reissue") return ed.year === null || ed.year > book.year + 5;
    return true;
  });

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto border-2 border-wood-frame bg-card p-5 sm:p-7">
        <DialogHeader className="text-left">
          <DialogTitle className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
            Choose Cover Edition for {book.title}
          </DialogTitle>
          <DialogDescription className="text-[18px] text-muted-foreground">
            Pick the printing that matches your copy (1st edition, early printing, or republication), or upload your own photo.
          </DialogDescription>
        </DialogHeader>

        {/* Upload Your Own Photo + Reset */}
        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[54px] flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-primary px-5 py-2.5 text-[19px] font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            <Camera className="h-6 w-6 shrink-0" />
            {uploading ? "Saving Photo..." : "Upload Your Own Photo"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFilePick}
            className="hidden"
            aria-label={`Upload custom cover photo for ${book.title}`}
          />

          {record.customCoverUrl && (
            <button
              type="button"
              onClick={() => {
                onSelectCover(book.id, null);
                toast.success("Switched back to the default book cover.");
                onClose();
              }}
              className="inline-flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-primary bg-background px-4 py-2.5 text-[18px] font-bold text-foreground hover:bg-secondary"
            >
              <RotateCcw className="h-5 w-5 shrink-0" />
              Use Default Cover
            </button>
          )}
        </div>

        {/* Edition Era Filter */}
        {editions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `All Editions (${editions.length})` },
                { id: "early", label: "1st Edition & Early Printings" },
                { id: "reissue", label: "Republications & Reissues" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={filter === tab.id}
                className={cn(
                  "min-h-[46px] cursor-pointer rounded-xl border-2 px-4 py-1.5 text-[18px] font-bold transition-colors",
                  filter === tab.id
                    ? "border-wood-dark bg-wood-frame text-wood-text"
                    : "border-border bg-background text-foreground hover:bg-secondary",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Published Edition Covers Grid */}
        <div className="mt-3">
          {loading ? (
            <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-secondary/50 p-6 text-center text-[19px] text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              Looking up published editions of {book.title}...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-border bg-secondary/50 p-5 text-[18px] text-foreground">
              {error}
            </div>
          ) : visibleEditions.length === 0 ? (
            <div className="rounded-xl border border-border bg-secondary/50 p-5 text-[18px] text-muted-foreground">
              No matching edition covers found in this group. Try All Editions or tap Upload Your Own Photo above.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
              {visibleEditions.map((ed) => {
                const selected = record.customCoverUrl === ed.coverUrl;
                const isFirstEra = ed.editionTag.toLowerCase().includes("1st");
                return (
                  <button
                    key={ed.coverId}
                    type="button"
                    onClick={() => {
                      onSelectCover(book.id, ed.coverUrl, `${ed.editionTag} (${ed.label})`);
                      toast.success(`Cover updated to ${ed.label}.`);
                      onClose();
                    }}
                    className={cn(
                      "group flex cursor-pointer flex-col overflow-hidden rounded-xl border-2 bg-background p-2.5 text-left transition-colors hover:border-wood-frame hover:bg-secondary/60",
                      selected ? "border-gold-deep bg-gold/20" : "border-border",
                    )}
                  >
                    <div className="relative mx-auto aspect-[2/3] w-full max-w-[150px] overflow-hidden rounded-md bg-wood-back shadow-sm">
                      <img
                        src={ed.thumbUrl}
                        alt={`${book.title} — ${ed.label}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {selected && (
                        <span className="gold-ribbon-badge absolute top-1.5 right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full">
                          <Check className="h-5 w-5" />
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 space-y-1">
                      <span
                        className={cn(
                          "inline-block rounded-md px-2 py-0.5 text-[14px] font-bold",
                          isFirstEra
                            ? "gold-ribbon-badge"
                            : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        {ed.editionTag}
                      </span>
                      <p className="line-clamp-2 text-[16px] leading-snug font-semibold text-foreground">
                        {ed.label}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}