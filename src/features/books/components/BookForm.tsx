import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { HttpError } from "@/shared/lib/http";
import { Button } from "@/shared/ui/Button";
import { Field, SelectField } from "@/shared/ui/Field";
import { useCreateBook } from "../api/mutations";
import { BookInputSchema, GENRES, GENRE_LABELS } from "../api/schemas";
import type { Book, BookInput } from "../api/schemas";

export function BookForm({ onCreated }: { onCreated: (book: Book) => void }) {
  const createBook = useCreateBook();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<BookInput>({
    resolver: zodResolver(BookInputSchema),
    defaultValues: { genre: "roman" },
  });

  async function onSubmit(input: BookInput) {
    try {
      onCreated(await createBook.mutateAsync(input));
    } catch (error) {
      if (error instanceof HttpError && error.code === "isbn_taken") {
        setError("isbn", { message: "Cet ISBN est déjà au catalogue" }, { shouldFocus: true });
      } else {
        setError("root", { message: "L'enregistrement a échoué, réessayez." });
      }
    }
  }

  return <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
    <Field label="Titre" {...register("title")} error={errors.title?.message} />
    <Field label="Auteur" {...register("author")} error={errors.author?.message} />
    <Field label="ISBN" inputMode="numeric" {...register("isbn")} error={errors.isbn?.message} />
    <Field label="Année" type="number" {...register("year", { valueAsNumber: true })} error={errors.year?.message} />
    <SelectField label="Genre" {...register("genre")} error={errors.genre?.message}>
      {GENRES.map((genre) => <option key={genre} value={genre}>{GENRE_LABELS[genre]}</option>)}
    </SelectField>
    {errors.root?.message && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
    <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Enregistrement…" : "Ajouter le livre"}</Button>
  </form>;
}

