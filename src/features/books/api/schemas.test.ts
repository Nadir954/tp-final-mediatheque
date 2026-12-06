import { expect, test } from "vitest";
import { z } from "zod";
import { BookInputSchema, isValidIsbn13 } from "./schemas";

test("vérifie la clé et la longueur ISBN-13", () => {
  expect(isValidIsbn13("9782253063339")).toBe(true);
  expect(isValidIsbn13("9782253063338")).toBe(false);
  expect(isValidIsbn13("9782")).toBe(false);
});
test("associe un message français à chaque champ invalide", () => {
  const result = BookInputSchema.safeParse({ isbn: "", title: " ", author: "", genre: "autre", year: NaN });
  expect(result.success).toBe(false);
  if (!result.success) expect(z.flattenError(result.error).fieldErrors).toMatchObject({
    isbn: ["L'ISBN compte 13 chiffres"], title: ["Titre obligatoire"], author: ["Auteur obligatoire"],
    genre: ["Genre inconnu"], year: ["Année obligatoire"],
  });
});

