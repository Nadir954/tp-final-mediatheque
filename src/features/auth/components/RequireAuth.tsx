import { Navigate, Outlet, useLocation } from "react-router";
import type { User } from "../api";
import { loginPath } from "../navigation";
import { useAuthStore } from "../store";

export function RequireAuth({ role }: { role?: User["role"] }) {
  const user = useAuthStore((state) => state.user);
  const { pathname, search, hash } = useLocation();
  if (!user) return <Navigate to={loginPath(pathname + search + hash)} replace />;
  if (role && user.role !== role) return <Navigate to="/catalogue" replace />;
  return <Outlet />;
}

