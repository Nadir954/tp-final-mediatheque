import type { ReactNode } from "react";

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="grid gap-6"><h1>{title}</h1>{children}</section>;
}
