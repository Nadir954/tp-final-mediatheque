import { expect, test } from "vitest";
import { parseCatalogSearch } from "./search";

test("valeurs par défaut pour une URL vide", () => {
  expect(parseCatalogSearch(new URLSearchParams())).toEqual({ q: "", genre: "tous", sort: "title", page: 1 });
});
test("remplace les valeurs invalides", () => {
  expect(parseCatalogSearch(new URLSearchParams("genre=poesie&sort=prix&page=-3"))).toEqual({ q: "", genre: "tous", sort: "title", page: 1 });
});
test("convertit la page et conserve les filtres valides", () => {
  expect(parseCatalogSearch(new URLSearchParams("q=+du+&genre=sf&sort=-year&page=3"))).toEqual({
    q: "du", genre: "sf", sort: "-year", page: 3,
  });
});

