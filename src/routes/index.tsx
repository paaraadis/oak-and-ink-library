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
  CathedralCrest,
  GothicBookcaseCrown,
  GothicFiligreeDivider,
} from "@/components/GothicOrnaments";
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

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pams Bookshelf — First Edition & Book Collector Shelf" },
      {
        name: "description",
        content:
          "A warm wooden bookcase for organizing Stephen King, Richard Bachman, Anne Rice, Joe Hill, and Thomas Harris first editions and placeholder copies.",
      },
      { property: "og:title", content: "Pams Bookshelf" },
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
        (b) => !placedBookIds.has(b.id),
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

  const handleAddKnickKnack = (shelfId: string, label: string, imageUrl: string) => {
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
                },
              ],
            }
          : s,
      ),
    }));
    toast.success("Knick-knack added to your wooden shelf.");
  };

  const handleSaveCustomTrinket = (label: string, imageUrl: string) => {
    updateState((prev) => ({
      ...prev,
      customTrinkets: [
        { id: `trinket-${Date.now()}`, label, imageUrl },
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
    a.download = `pams-bookshelf-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup file saved to your device.");
  };

  const handleShareBackup = async () => {
    const file = new File([JSON.stringify(state, null, 2)], `pams-bookshelf-backup-${new Date().toISOString().slice(0, 10)}.json`, { type: "application/json" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Pams Bookshelf Backup" });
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
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3.5">
              <CathedralCrest className="h-12 w-10 sm:h-14 sm:w-11" />
              <div>
                <h1 className="font-gothic text-3xl font-bold tracking-wider text-gilded-ink sm:text-4xl">
                  Pams Bookshelf
                </h1>
                <p className="mt-0.5 text-[18px] text-gilded-muted">
                  <span className="font-bold text-gold">{counts.firstEditions}</span> First Editions
                  <span className="mx-2 text-gold/60">✦</span>
                  <span className="font-bold text-gold">{counts.placeholders}</span>{" "}
                  Placeholders to Upgrade
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="gold-control inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-[19px] font-bold transition-all hover:brightness-110"
            >
              <Settings className="h-6 w-6 text-gold" />
              Settings
            </button>
          </div>
        </header>

        {/* Big Search Bar, Shopping List Filter, and Cover/Spine Toggle */}
        <section
          aria-label="Search and view controls"
          className="mx-auto max-w-6xl space-y-3.5 px-4 pt-5 pb-6 sm:px-6"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-6 w-6 -translate-y-1/2 text-gold/80" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, Stephen King, Richard Bachman, Anne Rice, Joe Hill, Thomas Harris, or notes..."
              aria-label="Search books"
              className="gold-control min-h-[58px] w-full rounded-2xl pr-14 pl-13 text-[19px] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-gold/50"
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="gold-control-active inline-flex min-h-[54px] cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-[18px] font-bold transition-all hover:brightness-110"
              >
                <Barcode className="h-6 w-6 shrink-0 text-gold" />
                Scan Barcode
              </button>

              {state.shelves.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setAddKnickDialog({ open: true, shelfId: state.shelves[0]?.id ?? null })
                  }
                  className="gold-control inline-flex min-h-[54px] cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-[18px] font-bold transition-all hover:brightness-110"
                >
                  <Sparkles className="h-5 w-5 shrink-0 text-gold" />
                  Add Knick-Knack
                </button>
              )}

              <button
                type="button"
                onClick={() => setPlaceholdersOnly((prev) => !prev)}
                aria-pressed={placeholdersOnly}
                className={cn(
                  "inline-flex min-h-[54px] cursor-pointer items-center gap-2.5 rounded-xl px-4 py-2.5 text-[18px] font-bold transition-all hover:brightness-110",
                  placeholdersOnly ? "gold-control-active" : "gold-control",
                )}
              >
                <ShoppingBag className="h-5 w-5 shrink-0 text-gold" />
                Placeholders ({counts.placeholders})
              </button>
            </div>

            <div
              className="gold-control inline-flex rounded-xl p-1"
              role="group"
              aria-label="Book display style"
            >
              <button
                type="button"
                onClick={() => updateState((prev) => ({ ...prev, viewMode: "spine" }))}
                aria-pressed={state.viewMode === "spine"}
                className={cn(
                  "inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-[18px] font-bold transition-all",
                  state.viewMode === "spine"
                    ? "gold-control-active"
                    : "text-stone-200 hover:text-amber-100",
                )}
              >
                <Columns3 className="h-5 w-5 text-gold" />
                Book Spine View
              </button>
              <button
                type="button"
                onClick={() => updateState((prev) => ({ ...prev, viewMode: "cover" }))}
                aria-pressed={state.viewMode === "cover"}
                className={cn(
                  "inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-[18px] font-bold transition-all",
                  state.viewMode === "cover"
                    ? "gold-control-active"
                    : "text-stone-200 hover:text-amber-100",
                )}
              >
                <BookOpen className="h-5 w-5 text-gold" />
                Front Cover View
              </button>
            </div>
          </div>

          {/* Clear Sort By Buttons */}
          <div className="space-y-2">
            <span className="font-gothic block text-[17px] font-bold tracking-wider text-gold/90">
              Sort By
            </span>
            <div className="flex flex-wrap gap-2">
              {SORT_BUTTONS.map((btn) => {
                const active = sortMode === btn.mode && !placeholdersOnly;
                return (
                  <button
                    key={btn.mode}
                    type="button"
                    onClick={() => {
                      setSortMode(btn.mode);
                      setPlaceholdersOnly(false);
                    }}
                    aria-pressed={active}
                    className={cn(
                      "min-h-[48px] cursor-pointer rounded-xl px-4 py-2 text-[18px] font-bold transition-all hover:brightness-110",
                      active ? "gold-control-active" : "gold-control",
                    )}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <main className="mx-auto max-w-6xl px-3 pt-6 sm:px-6">
        {/* Carved Gothic Cathedral Oak Bookcase Container with Metallic Gold Trim */}
        <div className="bookcase-shell gothic-bookcase-shell overflow-hidden rounded-2xl">
          {/* Ornate Gothic Cathedral Arch & Rose-Window Crown Molding */}
          <GothicBookcaseCrown />

          {/* Vertical Wooden Left & Right Side Borders */}
          <div className="px-3 sm:px-6">
            <div className="overflow-hidden border-x-4 border-wood-dark bg-wood-back">
              {showCustomShelves ? (
                <>
                  {state.shelves.map((shelf) => (
                    <WoodenShelfRow
                      key={shelf.id}
                      shelf={shelf}
                      records={state.records}
                      viewMode={state.viewMode}
                      searchActive={searchActive}
                      visibleBookIds={visibleBookIds}
                      onSelectBook={setSelectedBookId}
                      onSelectKnickKnack={(shelfId, itemId, customLabel, customImageUrl) =>
                        setManageKnick({
                          shelfId,
                          itemId,
                          customLabel,
                          customImageUrl,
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

                  {/* Remaining Pre-Loaded Author Catalog Books — Separated by Author with Swipe */}
                  <UnplacedCatalogShelves
                    books={unassignedBooks}
                    records={state.records}
                    viewMode={state.viewMode}
                    emptyMessage={
                      searchActive
                        ? "No matching books outside your shelves."
                        : "Every catalog book is placed on one of your wooden shelves!"
                    }
                    onSelectBook={setSelectedBookId}
                  />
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

          {/* Heavy Carved Gothic Base Plinth */}
          <div className="bookcase-crown gothic-arch-border flex h-9 w-full items-center justify-center px-6 sm:h-11">
            <GothicFiligreeDivider className="w-full max-w-lg text-gold/70" />
          </div>
        </div>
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
        onClose={() => setSettingsOpen(false)}
        onSaveBackup={handleSaveBackup}
        onShareBackup={handleShareBackup}
        onRestoreBackup={handleRestoreBackup}
      />
    </div>
  );
}
