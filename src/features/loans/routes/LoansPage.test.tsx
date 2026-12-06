import { screen, waitFor, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

async function getReturnButton() {
  const link = await screen.findByRole("link", { name: "Dune" });
  const row = link.closest("li");
  if (!row) throw new Error("Ligne d’emprunt introuvable.");
  return within(row).getByRole("button", { name: "Rendre" });
}

test("retire le livre sans attendre la réponse du serveur", async () => {
  server.use(http.patch("*/api/books/:id", async () => { await delay("infinite"); }));
  const { user } = renderApp("/emprunts", { user: lea });
  await user.click(await getReturnButton());
  await waitFor(() => expect(screen.queryByRole("link", { name: "Dune" })).not.toBeInTheDocument());
});
test("restaure le livre quand le retour échoue", async () => {
  server.use(http.patch("*/api/books/:id", () => HttpResponse.json({}, { status: 500 })));
  const { user } = renderApp("/emprunts", { user: lea });
  await user.click(await getReturnButton());
  expect(await screen.findByRole("alert")).toHaveTextContent("Le retour a échoué");
  expect(await screen.findByRole("link", { name: "Dune" })).toBeInTheDocument();
});

