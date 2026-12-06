import { useQuery } from "@tanstack/react-query";
import { bookQueries } from "@/features/books";

export function LoanCount({ userId }: { userId: string }) {
  const { data } = useQuery(bookQueries.borrowedBy(userId));
  return data && <span className="ml-1 rounded-full bg-muted px-1.5 text-xs">{data.length}</span>;
}

