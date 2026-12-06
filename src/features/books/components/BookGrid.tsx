import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { Button } from "@/shared/ui/Button";
import { bookQueries } from "../api/queries";
import type { Book } from "../api/schemas";
import { Availability } from "./Availability";
import { GenreBadge } from "./GenreBadge";

function BookCard({ book, catalogUrl }: { book: Book; catalogUrl: string }) {
  const [showDetails, setShowDetails] = useState(false);
  const client = useQueryClient();
  const prefetch = () => { void client.prefetchQuery(bookQueries.detail(book.id)); };

  return <article className="grid content-start gap-3 rounded-xl border bg-card p-4">
    <GenreBadge genre={book.genre} />
    <h2 className="leading-tight">{book.title}</h2>
    <p className="text-sm text-muted-foreground">{book.author}</p>
    <Availability book={book} />
    {showDetails && <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
      <dt>Année</dt><dd>{book.year}</dd>
      <dt>ISBN</dt><dd>{book.isbn}</dd>
    </dl>}
    <div className="flex flex-wrap items-center gap-1">
      <Link to={`/catalogue/${encodeURIComponent(book.id)}`} state={{ catalogUrl }}
        onMouseEnter={prefetch} onFocus={prefetch} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
        Voir la fiche
      </Link>
      <Button variant="ghost" className="px-2" aria-expanded={showDetails}
        onClick={() => setShowDetails((value) => !value)}>{showDetails ? "Moins d’infos" : "Plus d’infos"}</Button>
    </div>
  </article>;
}

export function BookGrid({ books, catalogUrl }: { books: readonly Book[]; catalogUrl: string }) {
  if (!books.length) return <p className="rounded-xl border bg-card p-6 text-muted-foreground">Aucun livre ne correspond.</p>;
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {books.map((book) => <BookCard key={book.id} book={book} catalogUrl={catalogUrl} />)}
  </div>;
}

