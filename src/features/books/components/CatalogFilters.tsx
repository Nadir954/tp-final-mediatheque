import { GENRES, GENRE_LABELS } from "../api/schemas";
import type { CatalogSearch, SearchChanges } from "../search";

export type SearchOptions = { replace?: boolean };

export function CatalogFilters({ search, queryText, onChange }: {
  search: CatalogSearch; queryText: string;
  onChange: (changes: SearchChanges, options?: SearchOptions) => void;
}) {
  return <div className="grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-[2fr_1fr_1fr]">
    <label className="grid gap-1.5 text-sm font-semibold">Titre
      <input type="search" placeholder="Rechercher un titre" value={queryText}
        onChange={(event) => onChange({ q: event.target.value, page: "1" }, { replace: true })} />
    </label>
    <label className="grid gap-1.5 text-sm font-semibold">Genre
      <select value={search.genre} onChange={(event) => onChange({ genre: event.target.value, page: "1" })}>
        <option value="tous">Tous les genres</option>
        {GENRES.map((genre) => <option key={genre} value={genre}>{GENRE_LABELS[genre]}</option>)}
      </select>
    </label>
    <label className="grid gap-1.5 text-sm font-semibold">Tri
      <select value={search.sort} onChange={(event) => onChange({ sort: event.target.value, page: "1" })}>
        <option value="title">Titre (A à Z)</option>
        <option value="-year">Plus récents</option>
      </select>
    </label>
  </div>;
}

