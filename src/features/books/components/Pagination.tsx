import { Button } from "@/shared/ui/Button";

export function Pagination({ page, pages, pending, onPage }: {
  page: number; pages: number; pending: boolean; onPage: (page: number) => void;
}) {
  if (pages <= 1) return null;
  return <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-3">
    <Button variant="outline" disabled={pending || page <= 1} onClick={() => onPage(page - 1)}>Précédente</Button>
    <span className="text-sm">Page {page} sur {pages}</span>
    <Button variant="outline" disabled={pending || page >= pages} onClick={() => onPage(page + 1)}>Suivante</Button>
  </nav>;
}

