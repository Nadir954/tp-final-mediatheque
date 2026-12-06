import { cn } from "@/shared/lib/utils";
import { GENRE_LABELS } from "../api/schemas";
import type { Genre } from "../api/schemas";

const genreColors = {
  roman: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  policier: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200",
  sf: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  fantasy: "bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200",
  bd: "bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950 dark:text-fuchsia-200",
  jeunesse: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  essai: "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-100",
} satisfies Record<Genre, string>;

export function GenreBadge({ genre }: { genre: Genre }) {
  return <span className={cn("w-fit rounded-full px-2.5 py-1 text-xs font-medium", genreColors[genre])}>
    {GENRE_LABELS[genre]}
  </span>;
}

