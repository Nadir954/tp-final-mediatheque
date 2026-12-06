export function Spinner() {
  return <div role="status" className="flex items-center gap-3 p-4 text-muted-foreground">
    <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />
    Chargement…
  </div>;
}
