import { z } from "zod";

export const GENRES = ["roman", "policier", "sf", "fantasy", "bd", "jeunesse", "essai"] as const;
export type Genre = (typeof GENRES)[number];
export const GENRE_LABELS = {
  roman: "Roman", policier: "Policier", sf: "Science-fiction", fantasy: "Fantasy",
  bd: "Bande dessinée", jeunesse: "Jeunesse", essai: "Essai",
} satisfies Record<Genre, string>;

export function isValidIsbn13(isbn: string): boolean {
  if (!/^\d{13}$/.test(isbn)) return false;
  const sum = Array.from(isbn.slice(0, 12)).reduce(
    (total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0,
  );
  return Number(isbn[12]) === (10 - sum % 10) % 10;
}

export const BookInputSchema = z.object({
  isbn: z.string().trim().regex(/^\d{13}$/, "L'ISBN compte 13 chiffres")
    .refine((value) => !/^\d{13}$/.test(value) || isValidIsbn13(value), "Clé de contrôle invalide"),
  title: z.string().trim().min(1, "Titre obligatoire"),
  author: z.string().trim().min(1, "Auteur obligatoire"),
  genre: z.enum(GENRES, "Genre inconnu"),
  year: z.number("Année obligatoire").int("L’année doit être entière")
    .min(1450, "L’année doit être supérieure ou égale à 1450")
    .max(new Date().getFullYear(), "L’année ne peut pas être dans le futur"),
});

export const BookSchema = BookInputSchema.extend({
  id: z.string(),
  borrowedBy: z.string().nullable(),
  dueDate: z.iso.date().nullable(),
});
export const BookPageSchema = z.object({
  data: z.array(BookSchema), items: z.number().int().nonnegative(), pages: z.number().int().nonnegative(),
});
export type BookInput = z.infer<typeof BookInputSchema>;
export type Book = z.infer<typeof BookSchema>;

