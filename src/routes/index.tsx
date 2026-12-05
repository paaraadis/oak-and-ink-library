import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Barcode,
  BookOpen,
  Columns3,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  BarcodeScannerModal,
  type ApplyBarcodeEditionPayload,
} from "@/components/BarcodeScannerModal";
import { BookDetailModal } from "@/components/BookDetailModal";
import {
  AddKnickKnackModal,
  EditShelfModal,
  ManageKnickKnackModal,
  SettingsModal,
} from "@/components/ShelfModals";
import { SortedPlankCase } from "@/components/SortedPlankCase";
import { UnplacedCatalogShelves } from "@/components/UnplacedCatalogShelves";
import { WoodenShelfRow } from "@/components/WoodenShelfRow";
import { ALL_BOOKS, BOOK_BY_ID } from "@/data/otherAuthorsBooks";
import type {
  BookcaseShelf,
  BookcaseState,
  EditionStatus,
  KnickKnackSize,
  SortMode,
} from "@/data/types";
import {
  assignBookToShelf,
  createInitialBookcaseState,
  findBookShelf,
  getBookRecord,
  getFilteredAndSortedBooks,
  loadBookcaseState,
  moveShelfItem,
  parseBackupJson,
  saveBookcaseState,
} from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Button } from '@/components/ui/button';
import { useBookcaseSync } from '@/hooks/use-bookcase-sync';

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "My Bookshelf — First Edition & Book Collector Shelf" },
      {
        name: "description",
        content:
          "A warm wooden bookcase for organizing Stephen King, Richard Bachman, Anne Rice, Joe Hill, and Thomas Harris first editions and placeholder copies.",
      },
      { property: "og:title", content: "My Bookshelf" },
      {
        property: "og:description",
        content:
          "Organize Stephen King, Richard Bachman, Anne Rice, Joe Hill, and Thomas Harris books on warm wooden shelves with first edition tracking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookcaseHome,
});

const SORT_BUTTONS: { mode: SortMode; label: string }[] = [
  { mode: "shelves", label: "My Real-Life Shelves" },
  { mode: "year-asc", label: "Year: Oldest" },
  { mode: "year-desc", label: "Year: Newest" },
  { mode: "author", label: "Author" },
  { mode: "status", label: "Edition Status" },
  { mode: "title", label: "Title (A–Z)" },
];

function BookcaseHome() {
  const [state, setState] = useState<BookcaseState>(() => createInitialBookcaseState());
  const hydratedRef = useRef(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [placeholdersOnly, setPlaceholdersOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("shelves");

  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [addKnickDialog, setAddKnickDialog] = useState<{
    open: boolean;
    shelfId: string | null;
  }>({ open: false, shelfId: null });
  const [manageKnick, setManageKnick] = useState<{
    shelfId: string;
    itemId: string;
    customLabel: string;
    customImageUrl: string;
    size: KnickKnackSize;
  } | null>(null);
  const [shelfDialog, setShelfDialog] = useState<{
    shelf: BookcaseShelf | null;
    isNew: boolean;
  } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    setState(loadBookcaseState());
    hydratedRef.current = true;
  }, []);

  const sync = useBookcaseSync(state, setState);
  useEffect(() => { if (sync.incomingLink) setSettingsOpen(true); }, [sync.incomingLink]);

  const updateState = (updater: (prev: BookcaseState) => BookcaseState) => {
    setState((prev) => {
      const next = updater(prev);
      if (hydratedRef.current) {
        saveBookcaseState(next);
      }
      return next;
    });
  };

  const counts = useMemo(() => {
    let firstEditions = 0;
    let placeholders = 0;
    for (const book of ALL_BOOKS) {
      const st = getBookRecord(state, book.id).status;
      if (st === "first-edition") firstEditions += 1;
      else if (st === "placeholder") placeholders += 1;
    }
    return { firstEditions, placeholders };
  }, [state]);

  const placedBookIds = useMemo(() => {
    const ids = new Set<string>();
    for (const shelf of state.shelves) {
      for (const item of shelf.items) {
        if (item.type === "book") ids.add(item.bookId);
      }
    }
    return ids;
  }, [state.shelves]);

  const filteredSortedBooks = useMemo(
    () => getFilteredAndSortedBooks(state, searchQuery, placeholdersOnly, sortMode),
    [state, searchQuery, placeholdersOnly, sortMode],
  );

  const visibleBookIds = useMemo(
    () => new Set(filteredSortedBooks.map((b) => b.id)),
    [filteredSortedBooks],
  );

  const unassignedBooks = useMemo(
    () =>
      getFilteredAndSortedBooks(state, searchQuery, false, "year-asc").filter(
        (b) => !placedBookIds.has(b.id) && getBookRecord(state, b.id).status === "not-owned",
      ),
    [state, searchQuery, placedBookIds],
  );

  const handleUpdateStatus = (bookId: string, status: EditionStatus) => {
    updateState((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [bookId]: { ...getBookRecord(prev, bookId), status },
      },
    }));
  };

  const handleUpdateNotes = (bookId: string, notes: string) => {
    updateState((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [bookId]: { ...getBookRecord(prev, bookId), notes },
      },
    }));
  };

  const handleUpdateCover = (bookId: string, coverUrl: string | null, editionLabel?: string) => {
    updateState((prev) => {
      const existing = getBookRecord(prev, bookId);
      const { customCoverUrl: _cover, coverEditionLabel: _label, ...nextRecord } = existing;
      const updated = coverUrl
        ? {
            ...nextRecord,
            customCoverUrl: coverUrl,
            ...(editionLabel ? { coverEditionLabel: editionLabel } : {}),
          }
        : nextRecord;
      return {
        ...prev,
        records: {
          ...prev.records,
          [bookId]: updated,
        },
      };
    });
  };

  const handleUpdateSpine = (bookId: string, spineUrl: string | null) => {
    updateState((prev) => {
      const { customSpineUrl: _spine, ...record } = getBookRecord(prev, bookId);
      return { ...prev, records: { ...prev.records, [bookId]: { ...record, ...(spineUrl ? { customSpineUrl: spineUrl } : {}) } } };
    });
  };

  const handleAssignShelf = (bookId: string, shelfId: string | null) => {
    updateState((prev) => assignBookToShelf(prev, bookId, shelfId));
  };

  const handleMoveItem = (shelfId: string, itemId: string, direction: -1 | 1) => {
    updateState((prev) => moveShelfItem(prev, shelfId, itemId, direction));
  };

  const handleAddKnickKnack = (
    shelfId: string,
    label: string,
    imageUrl: string,
    size: KnickKnackSize = "medium",
  ) => {
    updateState((prev) => ({
      ...prev,
      shelves: prev.shelves.map((s) =>
        s.id === shelfId
          ? {
              ...s,
              items: [
                ...s.items,
                {
                  id: `kk-${Date.now()}`,
                  type: "knick-knack" as const,
                  kind: "custom" as const,
                  customLabel: label,
                  customImageUrl: imageUrl,
                  size,
                },
              ],
            }
          : s,
      ),
    }));
    toast.success("Knick-knack added to your wooden shelf.");
  };

  const handleSaveCustomTrinket = (label: string, imageUrl: string, size: KnickKnackSize = "medium") => {
    updateState((prev) => ({
      ...prev,
      customTrinkets: [
        { id: `trinket-${Date.now()}`, label, imageUrl, size },
        ...(prev.customTrinkets ?? []),
      ].slice(0, 20),
    }));
  };

  const handleDeleteSavedTrinket = (trinketId: string) => {
    updateState((prev) => ({
      ...prev,
      customTrinkets: (prev.customTrinkets ?? []).filter((t) => t.id !== trinketId),
    }));
    toast.success("Removed saved knick-knack photo.");
  };

  const handleApplyBarcodeEdition = (payload: ApplyBarcodeEditionPayload) => {
    updateState((prev) => {
      const existing = getBookRecord(prev, payload.bookId);
      const nextNotes =
        payload.noteLine && !existing.notes.includes(payload.noteLine)
          ? existing.notes.trim()
            ? `${existing.notes.trim()}\n${payload.noteLine}`
            : payload.noteLine
          : existing.notes;
      const nextRecord = {
        ...existing,
        status: payload.status,
        notes: nextNotes,
        ...(payload.coverUrl
          ? { customCoverUrl: payload.coverUrl }
          : existing.customCoverUrl
            ? { customCoverUrl: existing.customCoverUrl }
            : {}),
        ...(payload.editionLabel ? { coverEditionLabel: payload.editionLabel } : {}),
      };
      return {
        ...prev,
        records: {
          ...prev.records,
          [payload.bookId]: nextRecord,
        },
      };
    });
    const matchedTitle = BOOK_BY_ID[payload.bookId]?.title ?? "Book";
    toast.success(`Saved scanned edition details for ${matchedTitle}.`);
  };

  const handleRemoveKnickKnack = (shelfId: string, itemId: string) => {
    updateState((prev) => ({
      ...prev,
      shelves: prev.shelves.map((s) =>
        s.id === shelfId ? { ...s, items: s.items.filter((i) => i.id !== itemId) } : s,
      ),
    }));
    toast.success("Knick-knack removed from shelf.");
  };

  const handleUpdateKnickKnackSize = (shelfId: string, itemId: string, size: KnickKnackSize) => {
    updateState((prev) => ({
      ...prev,
      shelves: prev.shelves.map((s) =>
        s.id === shelfId
          ? {
              ...s,
              items: s.items.map((item) =>
                item.id === itemId && item.type === "knick-knack" ? { ...item, size } : item,
              ),
            }
          : s,
      ),
    }));
    setManageKnick((prev) =>
      prev && prev.shelfId === shelfId && prev.itemId === itemId ? { ...prev, size } : prev,
    );
  };

  const handleSaveShelfName = (shelfId: string | null, name: string) => {
    if (!shelfId) {
      updateState((prev) => ({
        ...prev,
        shelves: [...prev.shelves, { id: `shelf-${Date.now()}`, name, items: [] }],
      }));
      toast.success(`Added "${name}" to your bookcase.`);
      return;
    }
    updateState((prev) => ({
      ...prev,
      shelves: prev.shelves.map((s) => (s.id === shelfId ? { ...s, name } : s)),
    }));
    toast.success(`Renamed shelf to "${name}".`);
  };

  const handleMoveShelf = (shelfId: string, direction: -1 | 1) => {
    updateState((prev) => {
      const idx = prev.shelves.findIndex((s) => s.id === shelfId);
      const nextIdx = idx + direction;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.shelves.length) return prev;
      const next = [...prev.shelves];
      const current = next[idx];
      const swap = next[nextIdx];
      if (!current || !swap) return prev;
      next[idx] = swap;
      next[nextIdx] = current;
      return { ...prev, shelves: next };
    });
  };

  const handleDeleteShelf = (shelfId: string) => {
    updateState((prev) => ({
      ...prev,
      shelves: prev.shelves.filter((s) => s.id !== shelfId),
    }));
    toast.success("Shelf removed. All your books and notes are still safe in the catalog.");
  };

  const handleSaveBackup = () => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const a = document.createElement("a");
    a.href = url;
    a.download = `my-bookshelf-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup file saved to your device.");
  };

  const handleShareBackup = async () => {
    const file = new File([JSON.stringify(state, null, 2)], `my-bookshelf-backup-${new Date().toISOString().slice(0, 10)}.json`, { type: "application/json" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "My Bookshelf Backup" });
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          toast.error("Sharing is unavailable here. Save the backup file and send it instead.");
        }
      }
    } else {
      handleSaveBackup();
      toast.info("Send the saved backup by email or your cloud drive, then restore it on your other device.");
    }
  };

  const handleRestoreBackup = (fileText: string) => {
    const restored = parseBackupJson(fileText);
    if (!restored) {
      toast.error("That file could not be read as a bookcase backup. Please pick a saved backup file.");
      return;
    }
    setState(restored);
    saveBookcaseState(restored);
    setSettingsOpen(false);
    toast.success("Your bookcase backup has been restored.");
  };

  const selectedBook = selectedBookId ? (BOOK_BY_ID[selectedBookId] ?? null) : null;
  const selectedRecord = selectedBookId ? getBookRecord(state, selectedBookId) : null;
  const selectedBookShelf = selectedBookId ? findBookShelf(state, selectedBookId) : undefined;

  const showCustomShelves = sortMode === "shelves" && !placeholdersOnly;
  const searchActive = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-background pb-12 text-foreground">
      {/* Dark Header & Controls Panel with Metallic Gold Borders */}
      <div className="gilded-header-panel">
        <header className="border-b border-gold/25">
          <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-3 sm:flex sm:flex-wrap sm:justify-between sm:gap-4 sm:px-6 sm:py-4">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3.5">
              <div className="min-w-0">
                <h1 className="font-gothic text-xl font-bold text-gilded-ink sm:text-4xl">
                  My Bookshelf
                </h1>
                <p className="mt-0.5 text-sm text-gilded-muted sm:text-[18px]">
                  <span className="font-bold text-gold">{counts.firstEditions}</span> First Editions
                  <span className="mx-2 text-gold/60">✦</span>
                  <span className="font-bold text-gold">{counts.placeholders}</span>{" "}
                  <span className="sm:hidden">Placeholders</span><span className="hidden sm:inline">Placeholders to Upgrade</span>
                </p>
              </div>
            </div>

            <Button variant="ghost"
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Settings"
              className="gold-control h-11 w-11 shrink-0 rounded-lg p-2 sm:h-auto sm:w-auto sm:min-h-[52px] sm:px-5 sm:py-2.5 sm:text-[19px]"
            >
              <Settings className="h-6 w-6 text-gold" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
          </div>
        </header>

        {/* Big Search Bar, Shopping List Filter, and Cover/Spine Toggle */}
        <section
          aria-label="Search and view controls"
          className="mx-auto max-w-6xl space-y-2 px-3 pt-3 pb-3 sm:space-y-3.5 sm:px-6 sm:pt-5 sm:pb-6"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-6 w-6 -translate-y-1/2 text-gold/80" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books, authors, or notes…"
              aria-label="Search books"
              className="gold-control min-h-11 w-full rounded-lg pr-14 pl-13 text-base placeholder:text-gilded-muted sm:min-h-[58px] sm:text-[19px] focus:outline-none focus:ring-2 focus:ring-gold/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="gold-control absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full hover:brightness-110"
              >
                <X className="h-5 w-5 text-gold" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <Button variant="ghost" onClick={() => setScannerOpen(true)} className="gold-control-active h-auto min-h-11 min-w-0 whitespace-normal rounded-lg px-2 py-2 text-sm sm:min-h-[54px] sm:px-4 sm:text-lg"><Barcode /> Scan Barcode</Button>
            <Button variant="ghost" disabled={state.shelves.length === 0} onClick={() => setAddKnickDialog({ open: true, shelfId: state.shelves[0]?.id ?? null })} className="gold-control h-auto min-h-11 min-w-0 whitespace-normal rounded-lg px-2 py-2 text-sm sm:min-h-[54px] sm:px-4 sm:text-lg"><Sparkles /> Add Knick-Knack</Button>
            <Button variant="ghost" onClick={() => setPlaceholdersOnly(prev => !prev)} aria-pressed={placeholdersOnly} className={cn("h-auto min-h-11 min-w-0 whitespace-normal rounded-lg px-2 py-2 text-sm sm:min-h-[54px] sm:px-4 sm:text-lg", placeholdersOnly ? "gold-control-active" : "gold-control")}><ShoppingBag /> Placeholders ({counts.placeholders})</Button>
            <div className="gold-control grid min-h-11 min-w-0 grid-cols-2 gap-0.5 rounded-lg p-0.5 sm:ml-auto" role="group" aria-label="Book display style">
              <Button variant="ghost" aria-label="Book Spine View" aria-pressed={state.viewMode === 'spine'} onClick={() => updateState(prev => ({ ...prev, viewMode: 'spine' }))} className={cn("h-auto min-w-0 flex-col gap-0.5 px-1 py-1 text-xs sm:flex-row sm:gap-2 sm:px-4 sm:py-2 sm:text-lg", state.viewMode === 'spine' ? 'gold-control-active' : 'text-gilded-muted')}><Columns3 /><span>Spines</span></Button>
              <Button variant="ghost" aria-label="Front Cover View" aria-pressed={state.viewMode === 'cover'} onClick={() => updateState(prev => ({ ...prev, viewMode: 'cover' }))} className={cn("h-auto min-w-0 flex-col gap-0.5 px-1 py-1 text-xs sm:flex-row sm:gap-2 sm:px-4 sm:py-2 sm:text-lg", state.viewMode === 'cover' ? 'gold-control-active' : 'text-gilded-muted')}><BookOpen /><span>Covers</span></Button>
            </div>
          </div>

          <div className="space-y-1">
            <span className="font-gothic block text-sm font-bold text-gold sm:text-base">Sort By</span>
            <div role="region" aria-label="Swipeable book filters" tabIndex={0} className="shelf-scroll-strip flex gap-2 overflow-x-auto pb-1">
              {SORT_BUTTONS.map(item => <Button key={item.mode} variant="ghost" onClick={() => { setSortMode(item.mode); setPlaceholdersOnly(false); }} aria-pressed={sortMode === item.mode && !placeholdersOnly} className={cn("h-auto min-h-10 shrink-0 rounded-lg px-3 py-2 text-sm sm:min-h-12 sm:px-4 sm:text-lg", sortMode === item.mode && !placeholdersOnly ? 'gold-control-active' : 'gold-control')}>{item.label}</Button>)}
            </div>
          </div>
        </section>
      </div>

      <main className="mx-auto max-w-6xl px-3 pt-6 sm:px-6">
        {/* Oak Bookcase Container with Metallic Gold Trim */}
        <div className="bookcase-shell gothic-bookcase-shell overflow-hidden rounded-2xl">
          {/* Clean Oak Crown Molding */}
          <div className="bookcase-crown h-5 w-full border-b border-gold/40 sm:h-6" />

          {/* Vertical Wooden Left & Right Side Borders */}
          <div className="px-3 sm:px-6">
            <div className="overflow-hidden border-x-4 border-wood-dark bg-wood-back">
              {showCustomShelves ? (
                <>
                  {state.shelves.map((shelf, idx) => (
                    <WoodenShelfRow
                      key={shelf.id}
                      shelf={shelf}
                      records={state.records}
                      viewMode={state.viewMode}
                      searchActive={searchActive}
                      visibleBookIds={visibleBookIds}
                      webCorner={
                        idx === 0
                          ? "top-left"
                          : idx === 1
                            ? "top-right-sm"
                            : idx === 2
                              ? "top-left-sm"
                              : idx % 4 === 0
                                ? "top-right-sm"
                                : null
                      }
                      onSelectBook={setSelectedBookId}
                      onSelectKnickKnack={(shelfId, itemId, customLabel, customImageUrl, size) =>
                        setManageKnick({
                          shelfId,
                          itemId,
                          customLabel,
                          customImageUrl,
                          size,
                        })
                      }
                      onAddKnickKnack={(s) => setAddKnickDialog({ open: true, shelfId: s.id })}
                      onEditShelf={(s) => setShelfDialog({ shelf: s, isNew: false })}
                    />
                  ))}

                  {/* Add Custom Shelf Bar */}
                  <div className="shelf-header-wood flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
                    <p className="text-[18px] text-wood-text/90">
                      Need another shelf to match your real-life bookcase?
                    </p>
                    <button
                      type="button"
                      onClick={() => setShelfDialog({ shelf: null, isNew: true })}
                      className="inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl border-2 border-gold bg-wood-frame px-5 py-2 text-[19px] font-bold text-wood-text hover:bg-wood-plank"
                    >
                      <Plus className="h-5 w-5" />
                      Add a Wooden Shelf
                    </button>
                  </div>

                </>
              ) : (
                <SortedPlankCase
                  title={
                    placeholdersOnly
                      ? "Shopping List — Placeholder Copies to Upgrade"
                      : `All Books Sorted by ${SORT_BUTTONS.find((b) => b.mode === sortMode)?.label ?? "Title"}`
                  }
                  subtitle={
                    placeholdersOnly
                      ? "Tap any book when you find a First Edition at a bookstore to switch it right away."
                      : "Tap any book to update its edition status, write jacket notes, or place it on a shelf."
                  }
                  books={filteredSortedBooks}
                  records={state.records}
                  viewMode={state.viewMode}
                  emptyMessage={
                    placeholdersOnly
                      ? "No Placeholder Copies right now — you have no upgrades left on your shopping list!"
                      : "No books matched your search. Try another title, author, or year."
                  }
                  onSelectBook={setSelectedBookId}
                />
              )}
            </div>
          </div>

          {/* Clean Oak Base Plinth */}
          <div className="bookcase-crown gothic-arch-border h-5 w-full sm:h-6" />
        </div>
        {showCustomShelves && <div className="mt-6 overflow-hidden rounded-lg border border-gold/30">
          <UnplacedCatalogShelves books={unassignedBooks} records={state.records} viewMode="cover" emptyMessage="No unowned books match your search." onSelectBook={setSelectedBookId} />
        </div>}
      </main>

      {/* Modals */}
      <BookDetailModal
        book={selectedBook}
        record={selectedRecord}
        shelves={state.shelves}
        currentShelf={selectedBookShelf}
        onClose={() => setSelectedBookId(null)}
        onUpdateStatus={handleUpdateStatus}
        onUpdateNotes={handleUpdateNotes}
        onUpdateCover={handleUpdateCover}
        onUpdateSpine={handleUpdateSpine}
        onApplyBarcodeEdition={handleApplyBarcodeEdition}
        onAssignShelf={handleAssignShelf}
        onMoveBook={handleMoveItem}
      />

      <AddKnickKnackModal
        open={addKnickDialog.open}
        shelves={state.shelves}
        initialShelfId={addKnickDialog.shelfId}
        customTrinkets={state.customTrinkets ?? []}
        onClose={() => setAddKnickDialog({ open: false, shelfId: null })}
        onAdd={handleAddKnickKnack}
        onSaveCustomTrinket={handleSaveCustomTrinket}
        onDeleteSavedTrinket={handleDeleteSavedTrinket}
      />

      <BarcodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onApplyEdition={handleApplyBarcodeEdition}
        onOpenBook={setSelectedBookId}
      />

      <ManageKnickKnackModal
        target={manageKnick}
        shelves={state.shelves}
        onClose={() => setManageKnick(null)}
        onUpdateSize={handleUpdateKnickKnackSize}
        onMove={handleMoveItem}
        onRemove={handleRemoveKnickKnack}
      />

      {shelfDialog && (
        <EditShelfModal
          shelf={shelfDialog.shelf}
          isNew={shelfDialog.isNew}
          shelfIndex={
            shelfDialog.shelf
              ? state.shelves.findIndex((s) => s.id === shelfDialog.shelf?.id)
              : -1
          }
          totalShelves={state.shelves.length}
          onClose={() => setShelfDialog(null)}
          onSaveName={handleSaveShelfName}
          onMoveShelf={handleMoveShelf}
          onDeleteShelf={handleDeleteShelf}
        />
      )}

      <SettingsModal
        open={settingsOpen}
        sync={sync}
        onClose={() => setSettingsOpen(false)}
        onSaveBackup={handleSaveBackup}
        onShareBackup={handleShareBackup}
        onRestoreBackup={handleRestoreBackup}
      />
    </div>
  );
}
