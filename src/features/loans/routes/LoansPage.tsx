import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { useCurrentUser } from "@/features/auth";
import { GenreBadge, bookQueries, useReturnBook } from "@/features/books";
import type { Book } from "@/features/books";
import { daysUntil, formatDate, formatDueIn } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/Button";
import { Panel } from "@/shared/ui/Feedback";

function LoanRow({ book, onReturn, pending }: { book: Book; onReturn: () => void; pending: boolean }) {
  const late = book.dueDate !== null && daysUntil(book.dueDate) < 0;
  return <li className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4">
    <div className="grid gap-2">
      <Link className="font-semibold text-primary hover:underline" to={`/catalogue/${encodeURIComponent(book.id)}`}>{book.title}</Link>
      <GenreBadge genre={book.genre} />
      {book.dueDate && <p className={cn("text-sm", late ? "text-destructive" : "text-muted-foreground")}>
        {late ? "En retard :" : "À rendre"} {formatDueIn(book.dueDate)} ({formatDate(book.dueDate)})
      </p>}
    </div>
    <Button variant="outline" onClick={onReturn} disabled={pending}>Rendre</Button>
  </li>;
}

export function LoansPage() {
  const user = useCurrentUser();
  const { data: books } = useSuspenseQuery(bookQueries.borrowedBy(user.id));
  const returned = useReturnBook(user.id);

  return <Panel title="Mes emprunts">
    {returned.isError && <p role="alert" className="text-destructive">Le retour a échoué : le livre est revenu dans la liste.</p>}
    {books.length === 0 ? <p>Vous n’avez aucun emprunt en cours.</p> : <ul className="grid gap-3">
      {books.map((book) => <LoanRow key={book.id} book={book} pending={returned.isPending}
        onReturn={() => returned.mutate(book.id)} />)}
    </ul>}
  </Panel>;
}

