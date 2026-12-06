import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { expect, test } from "vitest";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

test("affiche les livres du catalogue", async () => {
  renderApp("/catalogue");
  expect(await screen.findByRole("heading", { name: "Dune" })).toBeInTheDocument();
  expect(screen.getByText("4 livres")).toBeInTheDocument();
});
test("filtre par genre et écrit le filtre dans l’URL", async () => {
  const { user, router } = renderApp("/catalogue");
  await screen.findByRole("heading", { name: "Dune" });
  await user.selectOptions(screen.getByLabelText("Genre"), "sf");
  expect(await screen.findByText("2 livres")).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Le Petit Prince" })).not.toBeInTheDocument();
  expect(router.state.location.search).toBe("?genre=sf");
});
test("relit le filtre depuis l’URL", async () => {
  renderApp("/catalogue?genre=sf");
  expect(await screen.findByText("2 livres")).toBeInTheDocument();
  expect(screen.getByLabelText("Genre")).toHaveValue("sf");
});
test("affiche et permet de relancer une erreur 500", async () => {
  server.use(http.get("*/api/books", () => HttpResponse.json({}, { status: 500 })));
  const { user } = renderApp("/catalogue");
  expect(await screen.findByRole("alert")).toHaveTextContent("500");
  server.resetHandlers();
  await user.click(screen.getByRole("button", { name: "Réessayer" }));
  expect(await screen.findByText("4 livres")).toBeInTheDocument();
});
test("affiche la 404 d’une fiche sous l’en-tête", async () => {
  renderApp("/catalogue/999");
  expect(await screen.findByText("Ce livre n'existe pas.")).toBeInTheDocument();
  expect(screen.getByRole("navigation", { name: "Navigation principale" })).toBeInTheDocument();
});

