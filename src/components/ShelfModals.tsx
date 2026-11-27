import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Download, Trash2, Upload } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { KNICK_KNACK_OPTIONS, KnickKnackSvg, getKnickKnackLabel } from "@/components/KnickKnackArt";
import type { BookcaseShelf, KnickKnackKind } from "@/data/types";

export function AddKnickKnackModal({
  shelf,
  onClose,
  onAdd,
}: {
  shelf: BookcaseShelf | null;
  onClose: () => void;
  onAdd: (shelfId: string, kind: KnickKnackKind) => void;
}) {
  if (!shelf) return null;
  return (
    <Dialog open={Boolean(shelf)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-2 border-wood-frame bg-card p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="font-serif text-2xl font-bold">
            Add a Knick-Knack to {shelf.name}
          </DialogTitle>
          <DialogDescription className="text-[18px] text-muted-foreground">
            Tap any decorative piece to place it onto the wooden plank.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {KNICK_KNACK_OPTIONS.map((item) => (
            <button
              key={item.kind}
              type="button"
              onClick={() => {
                onAdd(shelf.id, item.kind);
                onClose();
              }}
              className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-border bg-background p-3.5 text-left transition-colors hover:border-wood-frame hover:bg-secondary"
            >
              <div className="flex h-20 w-20 shrink-0 items-end justify-center rounded-lg bg-wood-back/90 p-1.5">
                <KnickKnackSvg kind={item.kind} className="h-16 w-16" />
              </div>
              <div>
                <div className="text-[19px] font-bold text-foreground">{item.label}</div>
                <div className="mt-0.5 text-[16px] text-muted-foreground">{item.description}</div>
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ManageKnickKnackModal({
  target,
  shelves,
  onClose,
  onMove,
  onRemove,
}: {
  target: { shelfId: string; itemId: string; kind: KnickKnackKind } | null;
  shelves: BookcaseShelf[];
  onClose: () => void;
  onMove: (shelfId: string, itemId: string, direction: -1 | 1) => void;
  onRemove: (shelfId: string, itemId: string) => void;
}) {
  if (!target) return null;
  const shelf = shelves.find((s) => s.id === target.shelfId);
  const idx = shelf ? shelf.items.findIndex((i) => i.id === target.itemId) : -1;
  if (!shelf || idx < 0) return null;

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md border-2 border-wood-frame bg-card p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="font-serif text-2xl font-bold">
            {getKnickKnackLabel(target.kind)}
          </DialogTitle>
          <DialogDescription className="text-[18px] text-muted-foreground">
            Spot {idx + 1} of {shelf.items.length} on {shelf.name}
          </DialogDescription>
        </DialogHeader>
        <div className="my-2 flex justify-center rounded-xl bg-wood-back p-4">
          <KnickKnackSvg kind={target.kind} className="shelf-item-shadow h-32 w-32" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={idx <= 0}
            onClick={() => onMove(shelf.id, target.itemId, -1)}
            className="inline-flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-primary bg-background px-4 py-2 text-[18px] font-bold hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-5 w-5" />
            Move Left
          </button>
          <button
            type="button"
            disabled={idx >= shelf.items.length - 1}
            onClick={() => onMove(shelf.id, target.itemId, 1)}
            className="inline-flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-primary bg-background px-4 py-2 text-[18px] font-bold hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
          >
            Move Right
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            onRemove(shelf.id, target.itemId);
            onClose();
          }}
          className="mt-2 inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-destructive px-4 py-2 text-[18px] font-bold text-destructive-foreground hover:bg-destructive/90"
        >
          <Trash2 className="h-5 w-5" />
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
      <DialogContent className="max-w-md border-2 border-wood-frame bg-card p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="font-serif text-2xl font-bold">
            {isNew ? "Add a Wooden Shelf" : "Edit Shelf"}
          </DialogTitle>
          <DialogDescription className="text-[18px] text-muted-foreground">
            Name your shelf to match your real-life bookcase.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <div>
            <label htmlFor="shelf-name-input" className="block text-[18px] font-bold">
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
              className="mt-1.5 min-h-[52px] w-full rounded-xl border-2 border-input bg-background px-4 text-[19px] text-foreground focus:border-primary focus:outline-none"
            />
            {error && <p className="mt-1.5 text-[17px] font-semibold text-destructive">{error}</p>}
          </div>

          <button
            type="submit"
            className="min-h-[54px] w-full cursor-pointer rounded-xl bg-primary px-6 py-2.5 text-[19px] font-bold text-primary-foreground hover:bg-primary/90"
          >
            {isNew ? "Add Shelf" : "Save Shelf Name"}
          </button>
        </form>

        {!isNew && shelf && (
          <div className="mt-3 space-y-3 border-t border-border pt-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={shelfIndex <= 0}
                onClick={() => onMoveShelf(shelf.id, -1)}
                className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-primary bg-background px-3 text-[18px] font-bold hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUp className="h-5 w-5" />
                Move Up
              </button>
              <button
                type="button"
                disabled={shelfIndex >= totalShelves - 1}
                onClick={() => onMoveShelf(shelf.id, 1)}
                className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-primary bg-background px-3 text-[18px] font-bold hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowDown className="h-5 w-5" />
                Move Down
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onDeleteShelf(shelf.id);
                onClose();
              }}
              className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-destructive bg-background px-4 text-[18px] font-bold text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              <Trash2 className="h-5 w-5" />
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
  onClose,
  onSaveBackup,
  onRestoreBackup,
}: {
  open: boolean;
  onClose: () => void;
  onSaveBackup: () => void;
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
      <DialogContent className="max-w-lg border-2 border-wood-frame bg-card p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="font-serif text-2xl font-bold">Bookcase Settings</DialogTitle>
          <DialogDescription className="text-[18px] text-muted-foreground">
            Everything saves automatically right here on your device — no login or password needed.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-3 space-y-3.5">
          <button
            type="button"
            onClick={onSaveBackup}
            className="flex min-h-[60px] w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-primary px-5 py-3 text-[19px] font-bold text-primary-foreground hover:bg-primary/90"
          >
            <Download className="h-6 w-6 shrink-0" />
            Save Backup
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex min-h-[60px] w-full cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-primary bg-background px-5 py-3 text-[19px] font-bold text-foreground hover:bg-secondary"
          >
            <Upload className="h-6 w-6 shrink-0" />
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

          <div className="rounded-xl border border-border bg-secondary/70 p-4 text-[17px] leading-relaxed text-foreground">
            <p className="font-bold">Add to Your iPhone Home Screen</p>
            <p className="mt-1 text-muted-foreground">
              In Safari on your iPhone, tap the Share button at the bottom and tap{" "}
              <span className="font-semibold text-foreground">Add to Home Screen</span> so your bookcase opens just like a real app.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}