import { Link, isRouteErrorResponse, useRevalidator, useRouteError } from "react-router";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";

export function RouteError() {
  const error = useRouteError();
  const revalidator = useRevalidator();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <Panel title="Page introuvable">
      <p>{typeof error.data === "string" ? error.data : "Cette adresse ne mène nulle part."}</p>
      <Link to="/catalogue" className="font-semibold text-primary">Retour au catalogue</Link>
    </Panel>;
  }
  return <ErrorView error={error} retry={() => { void revalidator.revalidate(); }} />;
}

