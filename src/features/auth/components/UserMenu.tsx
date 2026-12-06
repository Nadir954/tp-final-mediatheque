import { Link } from "react-router";
import { Button } from "@/shared/ui/Button";
import { useAuthStore } from "../store";

export function UserMenu() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  if (!user) return <Button variant="outline" asChild><Link to="/login">Se connecter</Link></Button>;

  return <div className="flex flex-wrap items-center gap-2">
    <span className="text-sm text-muted-foreground">{user.name}</span>
    <Button variant="ghost" onClick={logout}>Se déconnecter</Button>
  </div>;
}

