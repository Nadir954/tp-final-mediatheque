import { z } from "zod";
import { addDays, toIsoDate } from "@/shared/lib/format";
import { http } from "@/shared/api/http";
import type { CatalogSearch } from "../search";
import { BookPageSchema, BookSchema } from "./schemas";
import type { BookInput } from "./schemas";

const pageSize = z.coerce.number().int().positive().max(100).catch(8).parse(import.meta.env.VITE_PAGE_SIZE);
const bookPath = (id: string) => `/books/${encodeURIComponent(id)}`;

export function fetchBooks({ q, genre, sort, page }: CatalogSearch, signal?: AbortSignal) {
  const params = new URLSearchParams({ _page: String(page), _per_page: String(pageSize), _sort: sort });
  if (q) params.set("title:contains", q);
  if (genre !== "tous") params.set("genre", genre);
  return http(`/books?${params}`, BookPageSchema, { signal });
}
export function fetchBook(id: string, signal?: AbortSignal) {
  return http(bookPath(id), BookSchema, { signal });
}
export function fetchBorrowedBy(userId: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ borrowedBy: userId, _sort: "dueDate" });
  return http(`/books?${params}`, z.array(BookSchema), { signal });
}
export function borrowBook(id: string, userId: string) {
  return http(bookPath(id), BookSchema, {
    method: "PATCH",
    body: JSON.stringify({ borrowedBy: userId, dueDate: toIsoDate(addDays(new Date(), 21)) }),
  });
}
export function returnBook(id: string) {
  return http(bookPath(id), BookSchema, {
    method: "PATCH", body: JSON.stringify({ borrowedBy: null, dueDate: null }),
  });
}
export function createBook(input: BookInput) {
  return http("/books", BookSchema, { method: "POST", body: JSON.stringify(input) });
}

