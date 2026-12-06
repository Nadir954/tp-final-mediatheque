import { copyFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

test.beforeEach(() => copyFileSync("db.seed.json", "node_modules/.tmp/e2e-db.json"));

async function login(page: Page, account: string) {
  await page.getByLabel("E-mail").fill(`${account}@mediatheque.fr`);
  await page.getByLabel("Mot de passe", { exact: true }).fill(account);
  await page.getByRole("button", { name: "Se connecter", exact: true }).click();
}

test("catalogue : filtre, tri, pagination, historique et préchargement HTTP", async ({ page }) => {
  await page.goto("/catalogue");
  await expect(page.getByText("30 livres", { exact: true })).toBeVisible();
  await expect(page.locator("article")).toHaveCount(8);
  await page.getByRole("button", { name: "Suivante" }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText("Page 2 sur 4")).toBeVisible();
  await page.getByRole("combobox", { name: "Genre", exact: true }).selectOption("sf");
  await page.getByRole("combobox", { name: "Tri", exact: true }).selectOption("-year");
  await expect(page.getByText("6 livres", { exact: true })).toBeVisible();
  await expect(page).not.toHaveURL(/page=/);
  await expect(page.locator("article h2")).toHaveText([
    "Neuromancien", "Dune", "La Planète des singes", "Fahrenheit 451", "Fondation", "La Machine à explorer le temps",
  ]);
  await page.mouse.move(0, 0);
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Genre", exact: true })).toHaveValue("sf");
  const link = page.getByRole("link", { name: "Voir la fiche" }).first();
  const prefetch = page.waitForResponse((response) => /\/api\/books\/[^/?]+$/.test(response.url()));
  await link.hover();
  expect((await prefetch).status()).toBe(200);
  await link.click();
  await page.getByRole("link", { name: "Retour au catalogue" }).click();
  await expect(page.getByRole("combobox", { name: "Genre", exact: true })).toHaveValue("sf");
  await page.getByLabel("Titre", { exact: true }).fill("fond");
  await expect(page.getByRole("heading", { name: "Fondation", exact: true })).toBeVisible();
  await expect(page.getByText("1 livre", { exact: true })).toBeVisible();
});

test("session et thème persistants, puis rejet d’une session invalide", async ({ page }) => {
  await page.goto("/emprunts");
  await expect(page).toHaveURL(/login\?redirect=%2Femprunts/);
  await login(page, "lea");
  await expect(page.getByRole("heading", { name: "Mes emprunts" })).toBeVisible();
  await expect(page.getByText(/En retard/).first()).toBeVisible();
  await page.getByRole("button", { name: "Mode sombre" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("heading", { name: "Mes emprunts" })).toBeVisible();
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem("mediatheque-auth")!);
    saved.state.user.role = "superadmin";
    localStorage.setItem("mediatheque-auth", JSON.stringify(saved));
  });
  await page.reload();
  await expect(page).toHaveURL(/login/);
});

test("Tom : connexion, emprunt de Fondation, compteur, retour et disque", async ({ page, request }) => {
  await page.goto("/login?redirect=%2Fcatalogue%2F12");
  await login(page, "tom");
  await expect(page.getByRole("heading", { name: "Fondation", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Emprunter", exact: true }).click();
  await expect(page.getByText(/Vous avez emprunté ce livre/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Mes emprunts.*3/ })).toBeVisible();
  await page.getByRole("link", { name: /Mes emprunts/ }).click();
  const row = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: "Fondation", exact: true }) });
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: "Rendre" }).click();
  await expect(row).toHaveCount(0);
  await expect.poll(async () => (await (await request.get("/api/books/12")).json()).borrowedBy).toBeNull();
});

test("Léa : quota de trois livres et refus d’accès à l’administration", async ({ page }) => {
  await page.goto("/login?redirect=%2Fadmin");
  await login(page, "lea");
  await expect(page).toHaveURL(/\/catalogue$/);
  await expect(page.getByRole("link", { name: "Administration" })).toHaveCount(0);
  await page.goto("/catalogue/12");
  await page.getByRole("button", { name: "Emprunter", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Vous avez déjà 3 emprunts");
});

test("administration : modale accessible, validation, conflit et création réelle", async ({ page }) => {
  await page.goto("/login?redirect=%2Fadmin");
  await login(page, "admin");
  const trigger = page.getByRole("button", { name: "Nouveau livre" });
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "Nouveau livre" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("button", { name: "Ajouter le livre" }).click();
  await expect(page.getByLabel("Titre", { exact: true })).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Titre", { exact: true }).fill("Les Fourmis");
  await page.getByLabel("Auteur", { exact: true }).fill("Bernard Werber");
  await page.getByLabel("ISBN", { exact: true }).fill("9782625276015");
  await page.getByLabel("Année", { exact: true }).fill("1991");
  await page.getByRole("button", { name: "Ajouter le livre" }).click();
  await expect(page.getByText("Cet ISBN est déjà au catalogue")).toBeVisible();
  await page.getByLabel("ISBN", { exact: true }).fill("9782253063339");
  await page.getByRole("button", { name: "Ajouter le livre" }).click();
  await expect(page.getByRole("heading", { name: "Les Fourmis" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("erreurs 404 sous l’en-tête et API utilisateurs non exposée", async ({ page, request }) => {
  await page.goto("/catalogue/999");
  await expect(page.getByRole("heading", { name: "Page introuvable" })).toBeVisible();
  await expect(page.getByText("Ce livre n'existe pas.")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
  await page.goto("/nimportequoi");
  await expect(page.getByRole("heading", { name: "Page introuvable" })).toBeVisible();
  expect((await request.get("/api/users")).status()).toBe(403);
});
