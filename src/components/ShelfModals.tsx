import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Download,
  Share2,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  getKnickKnackSizeOption,
  KNICK_KNACK_SIZES,
  KnickKnackImage,
  compressUploadedTrinket,
} from "@/components/KnickKnackArt";
import type { BookcaseShelf, CustomTrinket, KnickKnackSize } from "@/data/types";
import { cn } from "@/lib/utils";
import { DeviceSyncControls } from '@/components/DeviceSyncControls';
import type { useBookcaseSync } from '@/hooks/use-bookcase-sync';

export function AddKnickKnackModal({
  open,
  shelves,
  initialShelfId,
  customTrinkets,
  onClose,
  onAdd,
  onSaveCustomTrinket,
  onDeleteSavedTrinket,
}: {
  open: boolean;
  shelves: BookcaseShelf[];
  initialShelfId: string | null;
  customTrinkets: CustomTrinket[];
  onClose: () => void;
  onAdd: (shelfId: string, label: string, imageUrl: string, size: KnickKnackSize) => void;
  onSaveCustomTrinket: (label: string, imageUrl: string, size: KnickKnackSize) => void;
  onDeleteSavedTrinket: (trinketId: string) => void;
}) {
  const [selectedShelfId, setSelectedShelfId] = useState<string>(
    initialShelfId ?? shelves[0]?.id ?? "",
  );
  const [customName, setCustomName] = useState("");
  const [selectedSize, setSelectedSize] = useState<KnickKnackSize>("medium");
  const [uploading, setUploading] = useState(false);
  const customFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setSelectedShelfId(initialShelfId ?? shelves[0]?.id ?? "");
      setCustomName("");
      setSelectedSize("medium");
      setUploading(false);
    }
  }, [open, initialShelfId, shelves]);

  if (!open || shelves.length === 0) return null;

  const activeShelf = shelves.find((s) => s.id === selectedShelfId) ?? shelves[0];
  if (!activeShelf) return null;

  const handleCustomPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressUploadedTrinket(file);
      const label = customName.trim() || file.name.replace(/\.[^.]+$/, "") || "My Knick-Knack";
      onSaveCustomTrinket(label, dataUrl, selectedSize);
      onAdd(activeShelf.id, label, dataUrl, selectedSize);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload that knick-knack photo.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="gilded-dialog max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl p-6 text-gilded-ink sm:p-7">
        <DialogHeader className="pr-14 text-left">
          <DialogTitle className="font-gothic text-2xl font-bold tracking-wide text-gilded-ink">
            Add a Knick-Knack to {activeShelf.name}
          </DialogTitle>
          <DialogDescription className="text-[17px] text-gilded-muted">
            Upload a photo or cutout PNG of your own Funko Pop, figurine, or keepsake to place on your wooden shelf.
          </DialogDescription>
        </DialogHeader>

        <div className="border-t border-gold/25" />

        {shelves.length > 1 && (
          <div className="space-y-1.5">
            <span className="font-gothic block text-[16px] font-bold tracking-wide text-gold">
              Place on Shelf
            </span>
            <div className="flex flex-wrap gap-2">
              {shelves.map((shelf) => {
                const selected = shelf.id === activeShelf.id;
                return (
                  <button
                    key={shelf.id}
                    type="button"
                    onClick={() => setSelectedShelfId(shelf.id)}
                    className={cn(
                      "modal-btn cursor-pointer transition-all hover:brightness-115",
                      selected ? "gold-control-active" : "gold-control",
                    )}
                  >
                    {shelf.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <span className="font-gothic block text-[15px] font-bold tracking-wide text-gold">
            Display Size on Shelf
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Knick-knack display size">
            {KNICK_KNACK_SIZES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={selectedSize === opt.value}
                onClick={() => setSelectedSize(opt.value)}
                className={cn(
                  "modal-btn cursor-pointer transition-all hover:brightness-115",
                  selectedSize === opt.value ? "gold-control-active" : "gold-control",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Upload Custom Knick-Knack Photo */}
        <div className="gilded-recessed-panel mt-1 space-y-3 rounded-xl border-dashed p-4">
          <h3 className="font-gothic text-[19px] font-bold tracking-wide text-gold">
            Upload Your Own Knick-Knack
          </h3>
          <p className="text-[15px] text-gilded-muted">
            Tip: On iPhone, press and hold any object in your Photos app to copy/save a cutout sticker with no background, then upload it here so it sits right on the wood!
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Name (e.g. Pennywise Funko, Paper Boat)"
              aria-label="Custom knick-knack name"
              className="gold-control modal-input flex-1 text-gilded-ink placeholder:text-gilded-muted/70 focus:outline-none focus:ring-2 focus:ring-gold/60"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => customFileRef.current?.click()}
              className="gold-control-active modal-btn inline-flex cursor-pointer items-center justify-center gap-1.5 transition-all hover:brightness-115 disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin text-gold" />
              ) : (
                <ImagePlus className="h-4 w-4 text-gold" />
              )}
              Upload Photo
            </button>
            <input
              ref={customFileRef}
              type="file"
              accept="image/*"
              onChange={handleCustomPhoto}
              className="hidden"
              aria-label="Upload custom knick-knack photo"
            />
          </div>
        </div>

        {customTrinkets.length > 0 && (
          <div className="mt-2 space-y-2.5 border-t border-gold/25 pt-3">
            <h3 className="font-gothic text-[18px] font-bold tracking-wide text-gold">
              Your Uploaded Knick-Knacks
            </h3>
            <p className="text-[15px] text-gilded-muted">
              Tap any saved photo below to place another copy onto {activeShelf.name}.
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {customTrinkets.map((item) => (
                <div
                  key={item.id}
                  className="gold-control flex items-center gap-2 rounded-xl p-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onAdd(activeShelf.id, item.label, item.imageUrl, selectedSize);
                      onClose();
                    }}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-1 text-left transition-colors hover:bg-gold/10"
                  >
                    <div className="bookcase-bay flex h-16 w-16 shrink-0 items-end justify-center rounded-lg border border-gold/30 p-1">
                      <KnickKnackImage
                        imageUrl={item.imageUrl}
                        label={item.label}
                        className="shelf-trinket-shadow h-14 w-14"
                      />
                    </div>
                    <span className="truncate text-[17px] font-bold text-gilded-ink">{item.label}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedTrinket(item.id)}
                    aria-label={`Delete saved ${item.label}`}
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gilded-muted transition-colors hover:bg-destructive/20 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function ManageKnickKnackModal({
  target,
  shelves,
  onClose,
  onUpdateSize,
  onMove,
  onRemove,
}: {
  target: {
    shelfId: string;
    itemId: string;
    customLabel: string;
    customImageUrl: string;
    size: KnickKnackSize;
  } | null;
  shelves: BookcaseShelf[];
  onClose: () => void;
  onUpdateSize: (shelfId: string, itemId: string, size: KnickKnackSize) => void;
  onMove: (shelfId: string, itemId: string, direction: -1 | 1) => void;
  onRemove: (shelfId: string, itemId: string) => void;
}) {
  if (!target) return null;
  const shelf = shelves.find((s) => s.id === target.shelfId);
  const idx = shelf ? shelf.items.findIndex((i) => i.id === target.itemId) : -1;
  const currentItem = shelf && idx >= 0 ? shelf.items[idx] : undefined;
  if (!shelf || idx < 0 || !currentItem || currentItem.type !== "knick-knack") return null;
  const activeSize = getKnickKnackSizeOption(currentItem.size ?? target.size);

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gilded-dialog max-w-md rounded-2xl p-6 text-gilded-ink">
        <DialogHeader className="pr-14 text-left">
          <DialogTitle className="font-gothic text-2xl font-bold tracking-wide text-gilded-ink">
            {target.customLabel}
          </DialogTitle>
          <DialogDescription className="text-[18px] text-gilded-muted">
            Spot {idx + 1} of {shelf.items.length} on {shelf.name}
          </DialogDescription>
        </DialogHeader>
        <div className="bookcase-bay my-2 flex min-h-[196px] items-end justify-center rounded-xl border border-gold/35 p-4">
          <KnickKnackImage
            imageUrl={target.customImageUrl}
            label={target.customLabel}
            className={cn("shelf-trinket-shadow transition-all", activeSize.previewClass)}
          />
        </div>
        <div className="space-y-1.5">
          <span className="font-gothic block text-[15px] font-bold tracking-wide text-gold">
            Display Size
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Change knick-knack size">
            {KNICK_KNACK_SIZES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={activeSize.value === opt.value}
                onClick={() => onUpdateSize(shelf.id, target.itemId, opt.value)}
                className={cn(
                  "modal-btn cursor-pointer px-2 transition-all hover:brightness-115",
                  activeSize.value === opt.value ? "gold-control-active" : "gold-control",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={idx <= 0}
            onClick={() => onMove(shelf.id, target.itemId, -1)}
            className="gold-control modal-btn inline-flex cursor-pointer items-center justify-center gap-1.5 transition-all hover:brightness-115 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4 text-gold" />
            Move Left
          </button>
          <button
            type="button"
            disabled={idx >= shelf.items.length - 1}
            onClick={() => onMove(shelf.id, target.itemId, 1)}
            className="gold-control modal-btn inline-flex cursor-pointer items-center justify-center gap-1.5 transition-all hover:brightness-115 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Move Right
            <ArrowRight className="h-4 w-4 text-gold" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            onRemove(shelf.id, target.itemId);
            onClose();
          }}
          className="modal-btn mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 border border-destructive/80 bg-destructive/85 text-destructive-foreground transition-all hover:bg-destructive"
        >
          <Trash2 className="h-4 w-4" />
          Remove from Shelf
        </button>
      </DialogContent>
    </Dialog>
  );
}

export function EditShelfModal({
  shelf,
  isNew,
  shelfIndex,
  totalShelves,
  onClose,
  onSaveName,
  onMoveShelf,
  onDeleteShelf,
}: {
  shelf: BookcaseShelf | null;
  isNew: boolean;
  shelfIndex: number;
  totalShelves: number;
  onClose: () => void;
  onSaveName: (shelfId: string | null, name: string) => void;
  onMoveShelf: (shelfId: string, direction: -1 | 1) => void;
  onDeleteShelf: (shelfId: string) => void;
}) {
  const [name, setName] = useState(shelf?.name ?? "");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError("Please type a shelf name first.");
      return;
    }
    onSaveName(isNew ? null : (shelf?.id ?? null), clean);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gilded-dialog max-w-md rounded-2xl p-6 text-gilded-ink">
        <DialogHeader className="pr-14 text-left">
          <DialogTitle className="font-gothic text-2xl font-bold tracking-wide text-gilded-ink">
            {isNew ? "Add a Wooden Shelf" : "Edit Shelf"}
          </DialogTitle>
          <DialogDescription className="text-[18px] text-gilded-muted">
            Name your shelf to match your real-life bookcase.
          </DialogDescription>
        </DialogHeader>

        <div className="border-t border-gold/25" />

        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <div>
            <label htmlFor="shelf-name-input" className="font-gothic block text-[18px] font-bold tracking-wide text-gold">
              Shelf Name
            </label>
            <input
              id="shelf-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="e.g. Top Shelf, Hallway Case, Dark Tower Row"
              className="gold-control modal-input mt-1.5 w-full text-gilded-ink placeholder:text-gilded-muted/70 focus:outline-none focus:ring-2 focus:ring-gold/60"
            />
            {error && <p className="mt-1.5 text-[17px] font-semibold text-gold">{error}</p>}
          </div>

          <button
            type="submit"
            className="gold-control-active modal-btn w-full cursor-pointer transition-all hover:brightness-115"
          >
            {isNew ? "Add Shelf" : "Save Shelf Name"}
          </button>
        </form>

        {!isNew && shelf && (
          <div className="mt-2.5 space-y-2.5 border-t border-gold/25 pt-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={shelfIndex <= 0}
                onClick={() => onMoveShelf(shelf.id, -1)}
                className="gold-control modal-btn inline-flex cursor-pointer items-center justify-center gap-1.5 transition-all hover:brightness-115 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUp className="h-4 w-4 text-gold" />
                Move Up
              </button>
              <button
                type="button"
                disabled={shelfIndex >= totalShelves - 1}
                onClick={() => onMoveShelf(shelf.id, 1)}
                className="gold-control modal-btn inline-flex cursor-pointer items-center justify-center gap-1.5 transition-all hover:brightness-115 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowDown className="h-4 w-4 text-gold" />
                Move Down
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onDeleteShelf(shelf.id);
                onClose();
              }}
              className="modal-btn inline-flex w-full cursor-pointer items-center justify-center gap-1.5 border border-destructive/80 bg-destructive/20 text-gilded-ink transition-all hover:bg-destructive hover:text-destructive-foreground"
            >
              <Trash2 className="h-4 w-4" />
              Delete Shelf (Books Stay Safe)
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function SettingsModal({
  open,
  sync,
  onClose,
  onSaveBackup,
  onShareBackup,
  onRestoreBackup,
}: {
  open: boolean;
  sync: ReturnType<typeof useBookcaseSync>;
  onClose: () => void;
  onSaveBackup: () => void;
  onShareBackup: () => void;
  onRestoreBackup: (fileText: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onRestoreBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="gilded-dialog max-h-[90dvh] max-w-lg overflow-y-auto rounded-2xl p-4 text-gilded-ink sm:p-6">
        <DialogHeader className="pr-14 text-left">
          <DialogTitle className="font-gothic text-2xl font-bold tracking-wide text-gilded-ink">
            My Bookshelf Settings
          </DialogTitle>
          <DialogDescription className="text-[18px] text-gilded-muted">
            {sync.linked ? 'Your bookshelf is saved here and shared with your linked devices.' : 'Saved on this device. Link your devices below for automatic updates without signing in.'}
          </DialogDescription>
        </DialogHeader>

        <div className="border-t border-gold/25" />

        <div className="mt-2.5 space-y-2.5">
          <DeviceSyncControls sync={sync} />
          <p className="text-sm text-gilded-muted sm:text-[15px]">To transfer your phone changes, save a backup on your phone, send that file to this device, and restore it here. Restoring replaces this browser’s bookshelf; save a backup here first.</p>
          <Button variant="ghost" onClick={onShareBackup} className="gold-control-active modal-btn h-auto w-full cursor-pointer gap-2 whitespace-normal">
            <Share2 className="h-4 w-4 shrink-0 text-gold" /> Share Backup
          </Button>
          <button
            type="button"
            onClick={onSaveBackup}
            className="gold-control-active modal-btn flex w-full cursor-pointer items-center justify-center gap-2 transition-all hover:brightness-115"
          >
            <Download className="h-4 w-4 shrink-0 text-gold" />
            Save Backup
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="gold-control modal-btn flex w-full cursor-pointer items-center justify-center gap-2 transition-all hover:brightness-115"
          >
            <Upload className="h-4 w-4 shrink-0 text-gold" />
            Restore Backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Choose a backup file to restore"
          />

          <div className="gilded-recessed-panel rounded-xl p-4 text-[17px] leading-relaxed text-gilded-ink">
            <p className="font-gothic font-bold tracking-wide text-gold">Add to Your iPhone Home Screen</p>
            <p className="mt-1 text-gilded-muted">
              In Safari on your iPhone, tap the Share button at the bottom and tap{" "}
              <span className="font-semibold text-gilded-ink">Add to Home Screen</span> so My Bookshelf opens just like a real app.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}