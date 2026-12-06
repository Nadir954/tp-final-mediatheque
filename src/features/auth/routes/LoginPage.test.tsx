import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderApp } from "@/test/render-app";

test("redirige vers la connexion puis revient sur la page privée", async () => {
  const { user, router } = renderApp("/emprunts");
  await screen.findByRole("heading", { name: "Connexion" });
  expect(router.state.location.search).toBe("?redirect=%2Femprunts");
  await user.type(screen.getByLabelText("E-mail"), "lea@mediatheque.fr");
  await user.type(screen.getByLabelText("Mot de passe"), "lea");
  await user.click(screen.getByRole("button", { name: "Se connecter" }));
  expect(await screen.findByRole("heading", { name: "Mes emprunts" })).toBeInTheDocument();
  expect(await screen.findByRole("link", { name: "Dune" })).toBeInTheDocument();
});
test("signale un mot de passe incorrect et conserve l’e-mail", async () => {
  const { user } = renderApp("/login");
  await user.type(screen.getByLabelText("E-mail"), "lea@mediatheque.fr");
  await user.type(screen.getByLabelText("Mot de passe"), "incorrect");
  await user.click(screen.getByRole("button", { name: "Se connecter" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou mot de passe incorrect.");
  expect(screen.getByLabelText("E-mail")).toHaveValue("lea@mediatheque.fr");
});

