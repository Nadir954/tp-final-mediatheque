import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { UserMenu, useAuthStore } from "@/features/auth";
import { LoanCount } from "@/features/loans";
import { ThemeToggle } from "@/features/theme";
import { cn } from "@/shared/lib/utils";
import { Spinner } from "@/shared/ui/Feedback";

const navClass = ({ isActive }: { isActive: boolean }) => cn(
  "inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted",
  isActive && "bg-muted text-primary",
);

export function RootLayout() {
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);

  return <>
    <a className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-3" href="#contenu">Aller au contenu</a>
    <header className="relative border-b bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link to="/" className="brand text-2xl font-semibold">Médiathèque</Link>
        <nav aria-label="Navigation principale" className="flex flex-wrap items-center gap-1">
          <NavLink className={navClass} to="/catalogue">Catalogue</NavLink>
          {user && <NavLink className={navClass} to="/emprunts">Mes emprunts <LoanCount userId={user.id} /></NavLink>}
          {user?.role === "admin" && <NavLink className={navClass} to="/admin">Administration</NavLink>}
        </nav>
        <div className="flex flex-wrap items-center gap-1"><ThemeToggle /><UserMenu /></div>
      </div>
      {navigation.state === "loading" && <div role="status" aria-label="Navigation en cours" className="absolute inset-x-0 bottom-0 h-0.5 animate-pulse bg-primary" />}
    </header>
    <main id="contenu" className="mx-auto max-w-7xl px-5 py-8 sm:py-12">
      <Suspense fallback={<Spinner />}><Outlet /></Suspense>
    </main>
  </>;
}

