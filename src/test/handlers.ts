import { http, HttpResponse } from "msw";
import type { User } from "@/features/auth";
import type { Book } from "@/features/books";

export const lea: User = { id: "u2", email: "lea@mediatheque.fr", name: "Léa", role: "member" };
export const admin: User = { id: "u1", email: "admin@mediatheque.fr", name: "Admin", role: "admin" };

const initialBooks: Book[] = [
  { id: "11", title: "Dune", author: "Frank Herbert", isbn: "9780441172719", genre: "sf", year: 1965, borrowedBy: lea.id, dueDate: "2026-12-31" },
  { id: "12", title: "Fondation", author: "Isaac Asimov", isbn: "9780553293357", genre: "sf", year: 1951, borrowedBy: null, dueDate: null },
  { id: "25", title: "Le Petit Prince", author: "Antoine de Saint-Exupéry", isbn: "9782070612758", genre: "jeunesse", year: 1943, borrowedBy: lea.id, dueDate: "2026-12-01" },
  { id: "5", title: "La Peste", author: "Albert Camus", isbn: "9782040411800", genre: "roman", year: 1947, borrowedBy: null, dueDate: null },
];

let books = structuredClone(initialBooks);
export function resetBooks() {
  books = structuredClone(initialBooks);
}

export const handlers = [
  http.get("*/api/books", ({ request }) => {
    const params = new URL(request.url).searchParams;
    const q = params.get("title:contains")?.toLowerCase();
    const genre = params.get("genre");
    const borrower = params.get("borrowedBy");
    const filtered = books.filter((book) =>
      (!q || book.title.toLowerCase().includes(q)) &&
      (!genre || book.genre === genre) &&
      (!borrower || book.borrowedBy === borrower));
    const sort = params.get("_sort");
    if (sort === "-year") filtered.sort((left, right) => right.year - left.year);
    if (sort === "title") filtered.sort((left, right) => left.title.localeCompare(right.title));
    if (sort === "dueDate") filtered.sort((left, right) => (left.dueDate ?? "").localeCompare(right.dueDate ?? ""));
    if (!params.has("_page")) return HttpResponse.json(filtered);
    const page = Number(params.get("_page"));
    const size = Number(params.get("_per_page") ?? 8);
    return HttpResponse.json({
      data: filtered.slice((page - 1) * size, page * size),
      items: filtered.length,
      pages: Math.ceil(filtered.length / size),
    });
  }),
  http.get("*/api/books/:id", ({ params }) => {
    const book = books.find(({ id }) => id === params.id);
    return book ? HttpResponse.json(book) : HttpResponse.json({ error: "not_found" }, { status: 404 });
  }),
  http.post<Record<string, string>, Omit<Book, "id" | "borrowedBy" | "dueDate">>("*/api/books", async ({ request }) => {
    const input = await request.json();
    if (books.some(({ isbn }) => isbn === input.isbn)) {
      return HttpResponse.json({ error: "isbn_taken" }, { status: 409 });
    }
    const book = { ...input, id: "100", borrowedBy: null, dueDate: null };
    books.push(book);
    return HttpResponse.json(book, { status: 201 });
  }),
  http.patch<{ id: string }, Pick<Book, "borrowedBy" | "dueDate">>("*/api/books/:id", async ({ request, params }) => {
    const book = books.find(({ id }) => id === params.id);
    if (!book) return HttpResponse.json({ error: "not_found" }, { status: 404 });
    const changes = await request.json();
    if (changes.borrowedBy) {
      if (book.borrowedBy) return HttpResponse.json({ error: "already_borrowed" }, { status: 409 });
      if (books.filter(({ borrowedBy }) => borrowedBy === changes.borrowedBy).length >= 3) {
        return HttpResponse.json({ error: "loan_limit" }, { status: 409 });
      }
    }
    Object.assign(book, changes);
    return HttpResponse.json(book);
  }),
  http.post<Record<string, string>, { email: string; password: string }>("*/api/login", async ({ request }) => {
    const { email, password } = await request.json();
    if (email === lea.email && password === "lea") return HttpResponse.json(lea);
    if (email === admin.email && password === "admin") return HttpResponse.json(admin);
    return HttpResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }),
];

