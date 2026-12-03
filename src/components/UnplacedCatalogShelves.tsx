import { ChevronRight } from "lucide-react";
import { BookCoverArtwork } from "@/components/BookItem";
import { Button } from "@/components/ui/button";
import type { BookCatalogEntry, BookUserRecord, ViewMode } from "@/data/types";

interface UnplacedCatalogShelvesProps {
  books: BookCatalogEntry[];
  records: Record<string, BookUserRecord>;
  viewMode: ViewMode;
  title?: string;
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
  title = "Unowned Book Catalog",
  emptyMessage,
  onSelectBook,
}: UnplacedCatalogShelvesProps) {
  const buckets = groupUnplacedBooksByAuthor(books);

  return (
    <section aria-label={title} className="border-t border-gold/30 bg-obsidian px-4 py-5 text-gilded-ink sm:px-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <h2 className="font-gothic text-xl font-bold sm:text-2xl">{title}</h2>
        <span className="shrink-0 text-base text-gilded-muted">{books.length} books</span>
      </div>
      {buckets.length === 0 ? <p className="py-8 text-gilded-muted">{emptyMessage}</p> : buckets.map(bucket => (
        <section key={bucket.key} aria-label={`${bucket.heading} catalog books`} className="mt-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-gold/20 pb-2">
            <h3 className="min-w-0 font-gothic text-lg font-bold text-gold">{bucket.heading}</h3>
            <span className="flex shrink-0 items-center gap-1 text-sm text-gilded-muted">{bucket.books.length}<ChevronRight className="h-4 w-4" /></span>
          </div>
          <div role="region" aria-label={`${bucket.heading} catalog row`} tabIndex={0} className="shelf-scroll-strip flex snap-x snap-proximity gap-4 overflow-x-auto py-4">
            {bucket.books.map(book => (
              <Button key={book.id} variant="ghost" onClick={() => onSelectBook(book.id)} aria-label={`${book.title} by ${book.penName ?? book.author}, ${book.year}`} className="h-auto w-[132px] shrink-0 snap-start flex-col items-start justify-start gap-2 whitespace-normal rounded-md p-0 text-left hover:bg-obsidian-surface sm:w-[150px]">
                <div className="aspect-[2/3] w-full"><BookCoverArtwork book={book} record={records[book.id] ?? { status: "not-owned", notes: "" }} /></div>
                <span className="line-clamp-2 min-h-10 w-full text-sm font-semibold leading-5 text-gilded-ink">{book.title}</span>
                <span className="text-sm text-gilded-muted">{book.year}</span>
              </Button>
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
