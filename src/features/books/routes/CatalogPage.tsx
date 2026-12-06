import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { cn } from "@/shared/lib/utils";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";
import { Spinner } from "@/shared/ui/Spinner";
import { bookQueries } from "../api/queries";
import { BookGrid } from "../components/BookGrid";
import { CatalogFilters } from "../components/CatalogFilters";
import type { SearchOptions } from "../components/CatalogFilters";
import { Pagination } from "../components/Pagination";
import { DEFAULT_PARAMS, parseCatalogSearch } from "../search";
import type { SearchChanges } from "../search";

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);
  const query = useQuery(bookQueries.list(search));

  function changeSearch(changes: SearchChanges, options?: SearchOptions) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const [key, value] of Object.entries(changes)) {
        if (!value || value === DEFAULT_PARAMS[key]) next.delete(key);
        else next.set(key, value);
      }
      return next;
    }, options);
  }

  const suffix = params.toString();
  const catalogUrl = suffix ? `/catalogue?${suffix}` : "/catalogue";

  return <Panel title="Catalogue">
    <CatalogFilters search={search} queryText={params.get("q") ?? ""} onChange={changeSearch} />
    {query.isPending && <Spinner />}
    {query.isError && <ErrorView error={query.error} retry={() => { void query.refetch(); }} />}
    {query.data && <div aria-busy={query.isPlaceholderData} className={cn("grid gap-4", query.isPlaceholderData && "opacity-55")}>
      <p role="status" className="text-sm text-muted-foreground">{query.data.items} livre{query.data.items === 1 ? "" : "s"}</p>
      <BookGrid books={query.data.data} catalogUrl={catalogUrl} />
      <Pagination page={Math.min(search.page, query.data.pages)} pages={query.data.pages} pending={query.isPlaceholderData}
        onPage={(page) => changeSearch({ page: String(page) })} />
    </div>}
  </Panel>;
}

