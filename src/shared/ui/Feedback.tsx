import type { ReactNode } from "react";
import { Button } from "./Button";

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="grid gap-6"><h1>{title}</h1>{children}</section>;
}
export function Spinner() {
  return <div role="status" className="flex items-center gap-3 p-4 text-muted-foreground">
    <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />
    Chargement…
  </div>;
}
export function ErrorView({ error, retry }: { error: unknown; retry?: () => void }) {
  return <div role="alert" className="grid justify-items-start gap-3 rounded-xl border border-destructive/40 bg-card p-4">
    <p>{error instanceof Error ? error.message : "Une erreur inattendue est survenue."}</p>
    {retry && <Button variant="outline" onClick={retry}>Réessayer</Button>}
  </div>;
}

