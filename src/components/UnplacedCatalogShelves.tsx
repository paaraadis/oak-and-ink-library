import { ChevronRight } from "lucide-react";
import { BookItem } from "@/components/BookItem";
import { GothicBaySpandrels } from "@/components/GothicOrnaments";
import type { BookCatalogEntry, BookUserRecord, ViewMode } from "@/data/types";
import { cn } from "@/lib/utils";

interface UnplacedCatalogShelvesProps {
  books: BookCatalogEntry[];
  records: Record<string, BookUserRecord>;
  viewMode: ViewMode;
  emptyMessage: string;
  onSelectBook: (bookId: string) => void;
}

interface AuthorBucket {
  key: string;
  heading: string;
  books: BookCatalogEntry[];
}

export function groupUnplacedBooksByAuthor(books: BookCatalogEntry[]): AuthorBucket[] {
  const groups: AuthorBucket[] = [
    { key: "stephen-king", heading: "Stephen King", books: [] },
    { key: "stephen-king-extras", heading: "Stephen King — Kids Books & Extras", books: [] },
    { key: "richard-bachman", heading: "Richard Bachman (Stephen King)", books: [] },
    { key: "anne-rice", heading: "Anne Rice", books: [] },
    { key: "joe-hill", heading: "Joe Hill", books: [] },
    { key: "thomas-harris", heading: "Thomas Harris", books: [] },
  ];

  for (const book of books) {
    if (book.penName === "Richard Bachman") {
      groups[2]?.books.push(book);
    } else if (book.series?.startsWith("King Extra")) {
      groups[1]?.books.push(book);
    } else if (book.author === "Stephen King") {
      groups[0]?.books.push(book);
    } else if (book.author === "Anne Rice") {
      groups[3]?.books.push(book);
    } else if (book.author === "Joe Hill") {
      groups[4]?.books.push(book);
    } else if (book.author === "Thomas Harris") {
      groups[5]?.books.push(book);
    }
  }

  return groups.filter((g) => g.books.length > 0);
}

export function UnplacedCatalogShelves({
  books,
  records,
  viewMode,
  emptyMessage,
  onSelectBook,
}: UnplacedCatalogShelvesProps) {
  const buckets = groupUnplacedBooksByAuthor(books);

  return (
    <section aria-label="More Books in Catalog by Author">
      <div className="shelf-header-wood px-4 py-3.5 text-wood-text sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-gothic text-[20px] font-bold tracking-wider sm:text-[22px]">
            More Books in Catalog
          </h2>
          <span className="text-[17px] opacity-90">
            {books.length} {books.length === 1 ? "book" : "books"} not on a shelf yet
          </span>
        </div>
        <p className="mt-1 text-[16px] text-wood-text/85">
          Separated by author — swipe across each wooden row and tap any book to add it to a shelf.
        </p>
      </div>

      {buckets.length === 0 ? (
        <>
          <div className="bookcase-bay flex min-h-[150px] items-center justify-center px-6 py-8 text-center text-[18px] text-wood-text/85">
            {emptyMessage}
          </div>
          <div className="wooden-plank-ledge h-7 w-full sm:h-8" />
        </>
      ) : (
        buckets.map((bucket) => (
          <div key={bucket.key} aria-label={`${bucket.heading} unplaced books`}>
            <div className="flex items-center justify-between gap-2 bg-wood-dark/85 px-4 py-2 text-wood-text sm:px-6">
              <div className="flex items-baseline gap-2.5">
                <h3 className="font-gothic text-[18px] font-bold tracking-wider sm:text-[20px]">
                  {bucket.heading}
                </h3>
                <span className="text-[16px] text-wood-text/80">
                  {bucket.books.length} {bucket.books.length === 1 ? "book" : "books"}
                </span>
              </div>
              {bucket.books.length > 3 && (
                <span className="inline-flex items-center gap-0.5 text-[15px] font-semibold text-gold">
                  Swipe
                  <ChevronRight className="h-4 w-4" />
                </span>
              )}
            </div>

            <div className="bookcase-bay relative px-4 pt-7 pb-0 sm:px-6">
              <GothicBaySpandrels />
              <div
                className={cn(
                  "shelf-scroll-strip flex items-end overflow-x-auto pb-2.5 pt-1",
                  viewMode === "spine" ? "gap-[3px]" : "gap-3.5 sm:gap-4",
                )}
              >
                {bucket.books.map((book) => (
                  <BookItem
                    key={book.id}
                    book={book}
                    record={records[book.id] ?? { status: "not-owned", notes: "" }}
                    viewMode={viewMode}
                    onSelect={() => onSelectBook(book.id)}
                  />
                ))}
              </div>
            </div>

            <div className="wooden-plank-ledge h-7 w-full sm:h-8" />
          </div>
        ))
      )}
    </section>
  );
}