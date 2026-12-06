import { useEffect } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import { Button } from "@/shared/ui/Button";

const savedTheme = z.object({ theme: z.enum(["light", "dark"]) });
type ThemeState = z.infer<typeof savedTheme> & { toggle: () => void };

const useThemeStore = create<ThemeState>()(persist((set) => ({
  theme: "light",
  toggle: () => set(({ theme }) => ({ theme: theme === "light" ? "dark" : "light" })),
}), {
  name: "mediatheque-theme",
  partialize: ({ theme }) => ({ theme }),
  merge: (saved, current) => {
    const result = savedTheme.safeParse(saved);
    return result.success ? { ...current, ...result.data } : current;
  },
}));

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggle = useThemeStore((state) => state.toggle);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return <Button variant="ghost" onClick={toggle} aria-pressed={theme === "dark"}>Mode sombre</Button>;
}

