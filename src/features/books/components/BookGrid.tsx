import type { Book } from "../api/schemas";
import { BookCard } from "./BookCard";

export function BookGrid({ books, catalogUrl }: { books: readonly Book[]; catalogUrl: string }) {
  if (!books.length) return <p className="rounded-xl border bg-card p-6 text-muted-foreground">Aucun livre ne correspond.</p>;
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {books.map((book) => <BookCard key={book.id} book={book} catalogUrl={catalogUrl} />)}
  </div>;
}

