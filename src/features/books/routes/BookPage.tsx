import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { z } from "zod";
import { loginPath, useAuthStore } from "@/features/auth";
import { formatDueIn } from "@/shared/lib/format";
import { HttpError } from "@/shared/lib/http";
import { Button } from "@/shared/ui/Button";
import { useBorrowBook } from "../api/mutations";
import { bookQueries } from "../api/queries";
import { Availability } from "../components/Availability";
import { GenreBadge } from "../components/GenreBadge";

const locationState = z.object({ catalogUrl: z.string().regex(/^\/catalogue(?:\?|$)/) });

function borrowError(error: Error) {
  if (error instanceof HttpError) {
    if (error.code === "already_borrowed") return "Quelqu'un vient d'emprunter ce livre.";
    if (error.code === "loan_limit") return "Vous avez déjà 3 emprunts : rendez un livre d'abord.";
  }
  return "L’emprunt a échoué. Réessayez.";
}

export function BookPage() {
  const { bookId } = useParams();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const { data: book } = useSuspenseQuery(bookQueries.detail(bookId ?? ""));
  const borrow = useBorrowBook();
  const catalogUrl = locationState.safeParse(location.state).data?.catalogUrl ?? "/catalogue";

  return <section className="grid max-w-3xl gap-5">
    <Link to={catalogUrl} className="w-fit text-sm font-semibold text-primary">← Retour au catalogue</Link>
    <article className="grid justify-items-start gap-4 rounded-2xl border bg-card p-6 sm:p-8">
      <GenreBadge genre={book.genre} />
      <h1>{book.title}</h1>
      <p className="text-muted-foreground">{book.author} · {book.year}</p>
      <p className="text-sm">ISBN {book.isbn}</p>
      <Availability book={book} />
      {book.borrowedBy === null && (user
        ? <Button disabled={borrow.isPending} onClick={() => borrow.mutate({ id: book.id, userId: user.id })}>
          {borrow.isPending ? "Emprunt en cours…" : "Emprunter"}
        </Button>
        : <Button asChild><Link to={loginPath(location.pathname)}>Se connecter pour emprunter</Link></Button>)}
      {user && book.borrowedBy === user.id && book.dueDate && <p>Vous avez emprunté ce livre : à rendre {formatDueIn(book.dueDate)}.</p>}
      {borrow.isError && <p role="alert" className="text-destructive">{borrowError(borrow.error)}</p>}
    </article>
  </section>;
}

