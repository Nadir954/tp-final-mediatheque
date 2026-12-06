import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { expect, test } from "vitest";
import { admin, lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";

async function openForm(user: UserEvent) {
  await user.click(await screen.findByRole("button", { name: "Nouveau livre" }));
  expect(screen.getByRole("dialog", { name: "Nouveau livre" })).toBeInTheDocument();
}
async function submitBook(user: UserEvent, isbn: string) {
  await user.type(screen.getByLabelText("Titre"), "Les Fourmis");
  await user.type(screen.getByLabelText("Auteur"), "Bernard Werber");
  await user.type(screen.getByLabelText("ISBN"), isbn);
  await user.type(screen.getByLabelText("Année"), "1991");
  await user.click(screen.getByRole("button", { name: "Ajouter le livre" }));
}

test("un membre est redirigé vers le catalogue", async () => {
  const { router } = renderApp("/admin", { user: lea });
  expect(await screen.findByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/catalogue");
});
test("associe les erreurs du formulaire vide à leurs champs", async () => {
  const { user } = renderApp("/admin", { user: admin });
  await openForm(user);
  await user.click(screen.getByRole("button", { name: "Ajouter le livre" }));
  expect(await screen.findByText("Titre obligatoire")).toBeInTheDocument();
  expect(screen.getByLabelText("Auteur")).toHaveAccessibleDescription("Auteur obligatoire");
  expect(screen.getByText("L'ISBN compte 13 chiffres")).toBeInTheDocument();
  expect(screen.getByText("Année obligatoire")).toBeInTheDocument();
});
test("affiche le conflit ISBN sur le champ", async () => {
  const { user } = renderApp("/admin", { user: admin });
  await openForm(user);
  await submitBook(user, "9780441172719");
  expect(await screen.findByText("Cet ISBN est déjà au catalogue")).toBeInTheDocument();
  expect(screen.getByLabelText("ISBN")).toHaveAttribute("aria-invalid", "true");
});
test("ouvre la fiche du livre créé", async () => {
  const { user, router } = renderApp("/admin", { user: admin });
  await openForm(user);
  await submitBook(user, "9782253063339");
  expect(await screen.findByRole("heading", { name: "Les Fourmis" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/catalogue/100");
});

