import { useCallback, useEffect, useRef, useState } from "react";
import {
  Barcode,
  BookmarkCheck,
  Camera,
  Check,
  Loader2,
  Search,
  ShoppingBag,
  StopCircle,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { GothicFiligreeDivider, GothicModalArchHeader } from "@/components/GothicOrnaments";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { BookCatalogEntry, EditionStatus } from "@/data/types";
import { lookupBookByIsbn, type IsbnLookupResult } from "@/lib/isbnLookup";
import { cn } from "@/lib/utils";

export interface ApplyBarcodeEditionPayload {
  bookId: string;
  coverUrl: string | null;
  editionLabel: string;
  status: EditionStatus;
  noteLine: string;
}

interface BarcodeScannerModalProps {
  open: boolean;
  targetBook?: BookCatalogEntry | null;
  onClose: () => void;
  onApplyEdition: (payload: ApplyBarcodeEditionPayload) => void;
  onOpenBook?: (bookId: string) => void;
}

export function BarcodeScannerModal({
  open,
  targetBook = null,
  onClose,
  onApplyEdition,
  onOpenBook,
}: BarcodeScannerModalProps) {
  const [isbnInput, setIsbnInput] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [result, setResult] = useState<IsbnLookupResult | null>(null);
  const [chosenStatus, setChosenStatus] = useState<EditionStatus>("placeholder");
  const [appendNote, setAppendNote] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const stopControlsRef = useRef<{ stop: () => void } | null>(null);
  const busyCodeRef = useRef(false);

  const stopCamera = useCallback(() => {
    if (stopControlsRef.current) {
      try {
        stopControlsRef.current.stop();
      } catch {
        // ignore camera teardown error
      }
      stopControlsRef.current = null;
    }
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setCameraError("");
      setLookupError("");
      setResult(null);
      setIsbnInput("");
      busyCodeRef.current = false;
    }
    return () => stopCamera();
  }, [open, stopCamera]);

  const runLookup = useCallback(
    async (rawCode: string) => {
      setLoading(true);
      setLookupError("");
      setResult(null);
      try {
        const found = await lookupBookByIsbn(rawCode, targetBook);
        setResult(found);
        setChosenStatus(found.suggestedStatus);
        setIsbnInput(found.isbn);
      } catch (err) {
        setLookupError(err instanceof Error ? err.message : "Could not look up that barcode.");
      } finally {
        setLoading(false);
      }
    },
    [targetBook],
  );

  const startCamera = async () => {
    setCameraError("");
    setLookupError("");
    busyCodeRef.current = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Live camera isn't available in this browser — snap a photo of the barcode or type the ISBN below.");
      return;
    }
    setCameraActive(true);
    try {
      const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
        import("@zxing/browser"),
        import("@zxing/library"),
      ]);
      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.EAN_13,
        BarcodeFormat.EAN_8,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
        BarcodeFormat.CODE_128,
      ]);
      const reader = new BrowserMultiFormatReader(hints);
      const videoEl = videoRef.current;
      if (!videoEl) {
        setCameraActive(false);
        return;
      }
      const controls = await reader.decodeFromConstraints(
        { video: { facingMode: { ideal: "environment" } } },
        videoEl,
        (decoded) => {
          if (!decoded || busyCodeRef.current) return;
          busyCodeRef.current = true;
          const code = decoded.getText();
          stopCamera();
          toast.success(`Scanned barcode ${code}`);
          void runLookup(code);
        },
      );
      stopControlsRef.current = controls;
    } catch {
      stopCamera();
      setCameraError(
        "Camera access was blocked or unavailable. Tap 'Photo of Barcode' or enter the ISBN digits printed above the barcode.",
      );
    }
  };

  const handleBarcodePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    stopCamera();
    setLookupError("");
    setCameraError("");
    setLoading(true);
    const objectUrl = URL.createObjectURL(file);
    try {
      const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
        import("@zxing/browser"),
        import("@zxing/library"),
      ]);
      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.EAN_13,
        BarcodeFormat.EAN_8,
        BarcodeFormat.UPC_A,
        BarcodeFormat.CODE_128,
      ]);
      const reader = new BrowserMultiFormatReader(hints);
      const decoded = await reader.decodeFromImageUrl(objectUrl);
      const code = decoded.getText();
      toast.success(`Read barcode ${code} from photo`);
      await runLookup(code);
    } catch {
      setLoading(false);
      setLookupError(
        "Could not read a barcode in that photo. Try getting closer in good light, or type the 10- or 13-digit ISBN below.",
      );
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isbnInput.trim()) {
      setLookupError("Enter the 10- or 13-digit ISBN number printed by the barcode.");
      return;
    }
    stopCamera();
    void runLookup(isbnInput);
  };

  const activeBook = targetBook ?? result?.matchedBook ?? null;

  const handleApply = () => {
    if (!result || !activeBook) return;
    const noteBits = [
      `ISBN ${result.isbn}`,
      result.publishYear ? String(result.publishYear) : null,
      result.publisher !== "Publisher not listed" ? result.publisher : null,
      result.format || null,
      result.editionStatement || null,
    ].filter(Boolean);
    onApplyEdition({
      bookId: activeBook.id,
      coverUrl: result.coverUrl,
      editionLabel: result.editionLabel,
      status: chosenStatus,
      noteLine: appendNote ? noteBits.join(" • ") : "",
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="gilded-dialog max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl p-6 text-gilded-ink sm:p-7">
        <GothicModalArchHeader />
        <DialogHeader className="pr-14 text-left">
          <DialogTitle className="font-gothic flex items-center gap-2.5 text-2xl font-bold tracking-wide text-gilded-ink">
            <Barcode className="h-7 w-7 shrink-0 text-gold" />
            {targetBook ? `Scan Edition: ${targetBook.title}` : "Scan Book Barcode / ISBN"}
          </DialogTitle>
          <DialogDescription className="text-[17px] text-gilded-muted">
            Point your camera at the back-cover barcode, snap a photo, or type the ISBN to check which printing and edition you have.
          </DialogDescription>
        </DialogHeader>

        <GothicFiligreeDivider />

        {/* Camera / Photo Action Buttons */}
        <div className="mt-1 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {!cameraActive ? (
            <button
              type="button"
              onClick={startCamera}
              className="gold-control-active inline-flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[18px] font-bold transition-all hover:brightness-115"
            >
              <Camera className="h-5 w-5 shrink-0 text-gold" />
              Open Camera Scanner
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-destructive/80 bg-destructive/85 px-4 py-2.5 text-[18px] font-bold text-destructive-foreground hover:bg-destructive"
            >
              <StopCircle className="h-5 w-5 shrink-0" />
              Stop Camera
            </button>
          )}

          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="gold-control inline-flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[18px] font-bold transition-all hover:brightness-115"
          >
            <Upload className="h-5 w-5 shrink-0 text-gold" />
            Photo of Barcode
          </button>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleBarcodePhoto}
            className="hidden"
            aria-label="Upload or capture a barcode photo"
          />
        </div>

        {/* Live Camera Viewfinder */}
        {cameraActive && (
          <div className="relative overflow-hidden rounded-xl border border-gold/60 bg-obsidian">
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-56 w-full object-cover sm:h-64"
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-24 w-4/5 max-w-sm rounded-lg border-2 border-gold shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]" />
            </div>
            <p className="bg-obsidian/90 px-3 py-2 text-center text-[15px] font-semibold text-gold">
              Hold the barcode inside the gold frame in bright light...
            </p>
          </div>
        )}

        {cameraError && (
          <p className="gilded-recessed-panel rounded-xl px-4 py-3 text-[16px] font-semibold text-gold">
            {cameraError}
          </p>
        )}

        {/* Manual ISBN Lookup */}
        <form onSubmit={handleManualSubmit} className="space-y-1.5">
          <label htmlFor="isbn-manual-input" className="font-gothic block text-[17px] font-bold tracking-wide text-gold">
            Or Type ISBN Number (10 or 13 digits)
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="isbn-manual-input"
              type="text"
              inputMode="numeric"
              value={isbnInput}
              onChange={(e) => setIsbnInput(e.target.value)}
              placeholder="e.g. 9780385121675 or 0670813028"
              className="gold-control min-h-[52px] flex-1 rounded-xl px-4 text-[18px] text-gilded-ink placeholder:text-gilded-muted/70 focus:outline-none focus:ring-2 focus:ring-gold/60"
            />
            <button
              type="submit"
              disabled={loading}
              className="gold-control inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2 text-[18px] font-bold transition-all hover:brightness-115 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-gold" />
              ) : (
                <Search className="h-5 w-5 text-gold" />
              )}
              Check Edition
            </button>
          </div>
        </form>

        {loading && (
          <div className="gilded-recessed-panel flex items-center justify-center gap-3 rounded-xl p-5 text-[18px] font-semibold text-gilded-ink">
            <Loader2 className="h-6 w-6 animate-spin text-gold" />
            Looking up ISBN edition records...
          </div>
        )}

        {lookupError && (
          <p className="rounded-xl border border-destructive/70 bg-destructive/20 px-4 py-3 text-[17px] font-semibold text-gilded-ink">
            {lookupError}
          </p>
        )}

        {/* Edition Match Result */}
        {result && (
          <div className="gilded-recessed-panel space-y-4 rounded-xl p-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              {result.coverUrl && (
                <img
                  src={result.coverUrl}
                  alt={`${result.title} edition cover`}
                  className="shelf-item-shadow h-36 w-24 shrink-0 rounded-md border border-gold/45 object-cover"
                />
              )}
              <div className="min-w-0 flex-1 space-y-1.5">
                <span
                  className={cn(
                    "inline-block rounded-md px-2.5 py-1 text-[14px] font-bold",
                    result.verdict === "likely-first"
                      ? "gold-ribbon-badge"
                      : "border border-gold/55 bg-obsidian-surface text-gold",
                  )}
                >
                  {result.verdictTitle}
                </span>
                <h3 className="font-gothic text-xl font-bold tracking-wide text-gilded-ink">
                  {result.title}
                </h3>
                <p className="text-[17px] font-semibold text-gilded-muted">{result.author}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[16px] text-gilded-muted">
                  <span>ISBN: {result.isbn}</span>
                  <span className="text-gold/65">•</span>
                  <span>{result.publisher}</span>
                  {result.publishDateRaw && (
                    <>
                      <span className="text-gold/65">•</span>
                      <span>Published {result.publishDateRaw}</span>
                    </>
                  )}
                  {result.format && (
                    <>
                      <span className="text-gold/65">•</span>
                      <span>{result.format}</span>
                    </>
                  )}
                </div>
                <p className="pt-1 text-[16px] leading-snug text-gilded-ink">{result.verdictSummary}</p>
              </div>
            </div>

            {activeBook ? (
              <div className="space-y-3 border-t border-gold/25 pt-3">
                <p className="text-[16px] font-semibold text-gold">
                  Matched in your catalog: {activeBook.title} (Original {activeBook.year})
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setChosenStatus("first-edition")}
                    className={cn(
                      "flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-[17px] font-bold transition-all hover:brightness-115",
                      chosenStatus === "first-edition"
                        ? "gold-control-active"
                        : "gold-control opacity-85 hover:opacity-100",
                    )}
                  >
                    <BookmarkCheck className="h-5 w-5 shrink-0 text-gold" />
                    Mark First Edition
                  </button>
                  <button
                    type="button"
                    onClick={() => setChosenStatus("placeholder")}
                    className={cn(
                      "flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-[17px] font-bold transition-all hover:brightness-115",
                      chosenStatus === "placeholder"
                        ? "gold-control-placeholder"
                        : "gold-control opacity-85 hover:opacity-100",
                    )}
                  >
                    <ShoppingBag className="h-5 w-5 shrink-0 text-gold" />
                    Mark Placeholder Copy
                  </button>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-[16px] font-semibold text-gilded-ink">
                  <input
                    type="checkbox"
                    checked={appendNote}
                    onChange={(e) => setAppendNote(e.target.checked)}
                    className="h-5 w-5 accent-gold"
                  />
                  Add publisher &amp; ISBN details to Jacket Notes
                </label>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleApply}
                    className="gold-control-active inline-flex min-h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[18px] font-bold transition-all hover:brightness-115"
                  >
                    <Check className="h-5 w-5 text-gold" />
                    Save Edition to Bookshelf
                  </button>
                  {onOpenBook && !targetBook && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenBook(activeBook.id);
                      }}
                      className="gold-control min-h-[52px] cursor-pointer rounded-xl px-4 py-2.5 text-[17px] font-bold transition-all hover:brightness-115"
                    >
                      Open Book Details
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="border-t border-gold/25 pt-3 text-[16px] text-gilded-muted">
                This ISBN isn't matched to one of the Stephen King, Anne Rice, Joe Hill, or Thomas Harris titles in your catalog. To attach it to a specific book, open that book first and tap Scan Barcode.
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}