import { formatDate } from "@/shared/lib/format";
import type { Book } from "../api/schemas";

export function Availability({ book }: { book: Pick<Book, "borrowedBy" | "dueDate"> }) {
  if (book.borrowedBy === null) return <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Disponible</p>;
  return <p className="text-sm text-muted-foreground">
    {book.dueDate ? `Emprunté, retour prévu le ${formatDate(book.dueDate)}` : "Emprunté"}
  </p>;
}

