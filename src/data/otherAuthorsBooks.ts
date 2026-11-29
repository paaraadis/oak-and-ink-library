import type { BookCatalogEntry } from "./types";
import { ANNE_RICE_BOOKS } from "./anneRiceBooks";
import { STEPHEN_KING_BOOKS, STEPHEN_KING_RELATED_BOOKS } from "./stephenKingBooks";

export const JOE_HILL_BOOKS: BookCatalogEntry[] = [
  { id: "jh-20th-century-ghosts", title: "20th Century Ghosts", author: "Joe Hill", year: 2005, pages: 316, cloth: "cloth-slate" },
  { id: "jh-heart-shaped-box", title: "Heart-Shaped Box", author: "Joe Hill", year: 2007, pages: 376, cloth: "cloth-crimson" },
  { id: "jh-gunpowder", title: "Gunpowder", author: "Joe Hill", year: 2008, pages: 120, cloth: "cloth-umber" },
  { id: "jh-locke-and-key", title: "Locke & Key: Welcome to Lovecraft", author: "Joe Hill", year: 2008, pages: 168, series: "Locke & Key #1", cloth: "cloth-navy" },
  { id: "jh-horns", title: "Horns", author: "Joe Hill", year: 2010, pages: 370, cloth: "cloth-crimson" },
  { id: "jh-nos4a2", title: "NOS4A2", author: "Joe Hill", year: 2013, pages: 692, cloth: "cloth-teal" },
  { id: "jh-fireman", title: "The Fireman", author: "Joe Hill", year: 2016, pages: 747, cloth: "cloth-ochre" },
  { id: "jh-strange-weather", title: "Strange Weather", author: "Joe Hill", year: 2017, pages: 436, cloth: "cloth-navy" },
  { id: "jh-full-throttle", title: "Full Throttle", author: "Joe Hill", year: 2019, pages: 486, cloth: "cloth-umber" },
  { id: "jh-king-sorrow", title: "King Sorrow", author: "Joe Hill", year: 2025, pages: 896, cloth: "cloth-plum" },
];

export const THOMAS_HARRIS_BOOKS: BookCatalogEntry[] = [
  { id: "th-black-sunday", title: "Black Sunday", author: "Thomas Harris", year: 1975, pages: 318, cloth: "cloth-slate" },
  { id: "th-red-dragon", title: "Red Dragon", author: "Thomas Harris", year: 1981, pages: 348, series: "Hannibal Lecter #1", cloth: "cloth-crimson" },
  { id: "th-silence-lambs", title: "The Silence of the Lambs", author: "Thomas Harris", year: 1988, pages: 338, series: "Hannibal Lecter #2", cloth: "cloth-forest" },
  { id: "th-hannibal", title: "Hannibal", author: "Thomas Harris", year: 1999, pages: 484, series: "Hannibal Lecter #3", cloth: "cloth-plum" },
  { id: "th-hannibal-rising", title: "Hannibal Rising", author: "Thomas Harris", year: 2006, pages: 323, series: "Hannibal Lecter #4", cloth: "cloth-umber" },
  { id: "th-cari-mora", title: "Cari Mora", author: "Thomas Harris", year: 2019, pages: 309, cloth: "cloth-teal" },
];

export const ALL_BOOKS: BookCatalogEntry[] = [
  ...STEPHEN_KING_BOOKS,
  ...STEPHEN_KING_RELATED_BOOKS,
  ...ANNE_RICE_BOOKS,
  ...JOE_HILL_BOOKS,
  ...THOMAS_HARRIS_BOOKS,
];

export { ANNE_RICE_BOOKS, STEPHEN_KING_RELATED_BOOKS };

export const BOOK_BY_ID: Record<string, BookCatalogEntry> = Object.fromEntries(
  ALL_BOOKS.map((book) => [book.id, book]),
);