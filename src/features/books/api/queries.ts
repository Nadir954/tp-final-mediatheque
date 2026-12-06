import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { CatalogSearch } from "../search";
import { fetchBook, fetchBooks, fetchBorrowedBy } from "./books";

export const bookQueries = {
  all: () => ["books"] as const,
  list: (filters: CatalogSearch) => queryOptions({
    queryKey: [...bookQueries.all(), "list", filters],
    queryFn: ({ signal }) => fetchBooks(filters, signal),
    placeholderData: keepPreviousData,
  }),
  detail: (id: string) => queryOptions({
    queryKey: [...bookQueries.all(), "detail", id],
    queryFn: ({ signal }) => fetchBook(id, signal),
  }),
  borrowedBy: (id: string) => queryOptions({
    queryKey: [...bookQueries.all(), "borrowedBy", id],
    queryFn: ({ signal }) => fetchBorrowedBy(id, signal),
  }),
};

