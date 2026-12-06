import { Button } from "./Button";

export function ErrorView({ error, retry }: { error: unknown; retry?: () => void }) {
  return <div role="alert" className="grid justify-items-start gap-3 rounded-xl border border-destructive/40 bg-card p-4">
    <p>{error instanceof Error ? error.message : "Une erreur inattendue est survenue."}</p>
    {retry && <Button variant="outline" onClick={retry}>Réessayer</Button>}
  </div>;
}

