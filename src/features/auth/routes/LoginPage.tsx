import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useNavigate, useSearchParams } from "react-router";
import { HttpError } from "@/shared/lib/http";
import { Button } from "@/shared/ui/Button";
import { Panel } from "@/shared/ui/Feedback";
import { Field } from "@/shared/ui/Field";
import { login } from "../api";
import { safeRedirect } from "../navigation";
import { useAuthStore } from "../store";

const initialState: { error: string | null; email: string } = { error: null, email: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>{pending ? "Connexion…" : "Se connecter"}</Button>;
}

export function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const saveUser = useAuthStore((state) => state.login);
  const [state, formAction] = useActionState(async (_state: typeof initialState, data: FormData) => {
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    try {
      saveUser(await login(email, password));
      await navigate(safeRedirect(params.get("redirect")), { replace: true });
      return initialState;
    } catch (error) {
      return {
        email,
        error: error instanceof HttpError && error.status === 401
          ? "E-mail ou mot de passe incorrect."
          : "La connexion a échoué. Réessayez.",
      };
    }
  }, initialState);

  return <div className="mx-auto max-w-md">
    <Panel title="Connexion">
      <form action={formAction} className="grid gap-4 rounded-2xl border bg-card p-6">
        {state.error && <p role="alert" className="text-destructive">{state.error}</p>}
        <Field label="E-mail" name="email" type="email" autoComplete="username" required defaultValue={state.email} />
        <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
        <SubmitButton />
      </form>
    </Panel>
  </div>;
}

