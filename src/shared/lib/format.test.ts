import { expect, test } from "vitest";
import { addDays, daysUntil, formatDate, formatDueIn, toIsoDate } from "./format";

test("formate une date civile sans effet de fuseau", () => {
  expect(formatDate("2026-12-09")).toBe("9 décembre 2026");
});
test("calcule les jours et le libellé relatif, y compris les retards", () => {
  const today = new Date(2026, 11, 8, 23, 45);
  expect(daysUntil("2026-12-09", today)).toBe(1);
  expect(daysUntil("2026-12-05", today)).toBe(-3);
  expect(formatDueIn("2026-12-09", today)).toBe("demain");
  expect(formatDueIn("2026-12-05", today)).toBe("il y a 3 jours");
});
test("ajoute 21 jours sans modifier la date de départ", () => {
  const original = new Date(2026, 10, 25);
  expect(toIsoDate(addDays(original, 21))).toBe("2026-12-16");
  expect(toIsoDate(original)).toBe("2026-11-25");
});
test("conserve le jour local à minuit et demi", () => {
  expect(toIsoDate(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
});

