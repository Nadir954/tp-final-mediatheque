import { readFileSync } from "node:fs";
import { z } from "zod";
import { BookSchema } from "../src/features/books/api/schemas.ts";

try {
  const file = process.argv[2] ?? "db.json";
  const { books } = z.object({ books: z.array(z.unknown()) }).parse(JSON.parse(readFileSync(file, "utf8")));
  let valid = 0;
  books.forEach((book, index) => {
    const result = BookSchema.safeParse(book);
    if (result.success) valid += 1;
    else console.error(`Livre n°${index + 1}\n${z.prettifyError(result.error)}`);
  });
  const invalid = books.length - valid;
  console.log(`${valid} livres valides, ${invalid} livres refusés.`);
  if (invalid > 0) process.exitCode = 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

