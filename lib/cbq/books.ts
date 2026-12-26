export type Testament = "old" | "new";

export interface Book {
  id: string;
  name: string;
  number: number;
  testament: Testament;
}

const OLD_TESTAMENT = [
  "Genesis",
  "Exodus",
  "Leviticus",
  "Numbers",
  "Deuteronomy",
  "Joshua",
  "Judges",
  "Ruth",
  "1 Samuel",
  "2 Samuel",
  "1 Kings",
  "2 Kings",
  "1 Chronicles",
  "2 Chronicles",
  "Ezra",
  "Nehemiah",
  "Esther",
  "Job",
  "Psalms",
  "Proverbs",
  "Ecclesiastes",
  "Song of Solomon",
  "Isaiah",
  "Jeremiah",
  "Lamentations",
  "Ezekiel",
  "Daniel",
  "Hosea",
  "Joel",
  "Amos",
  "Obadiah",
  "Jonah",
  "Micah",
  "Nahum",
  "Habakkuk",
  "Zephaniah",
  "Haggai",
  "Zechariah",
  "Malachi",
];

const NEW_TESTAMENT = [
  "Matthew",
  "Mark",
  "Luke",
  "John",
  "Acts",
  "Romans",
  "1 Corinthians",
  "2 Corinthians",
  "Galatians",
  "Ephesians",
  "Philippians",
  "Colossians",
  "1 Thessalonians",
  "2 Thessalonians",
  "1 Timothy",
  "2 Timothy",
  "Titus",
  "Philemon",
  "Hebrews",
  "James",
  "1 Peter",
  "2 Peter",
  "1 John",
  "2 John",
  "3 John",
  "Jude",
  "Revelation",
];

const toId = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

const build = (names: string[], testament: Testament): Book[] =>
  names.map((name, i) => ({
    id: toId(name),
    name,
    number: i + 1,
    testament,
  }));

export const OLD_TESTAMENT_BOOKS = build(OLD_TESTAMENT, "old");
export const NEW_TESTAMENT_BOOKS = build(NEW_TESTAMENT, "new");
export const ALL_BOOKS: Book[] = [...OLD_TESTAMENT_BOOKS, ...NEW_TESTAMENT_BOOKS];

export const BOOK_IDS = new Set(ALL_BOOKS.map((b) => b.id));

export const booksFor = (testament: Testament): Book[] =>
  testament === "old" ? OLD_TESTAMENT_BOOKS : NEW_TESTAMENT_BOOKS;
