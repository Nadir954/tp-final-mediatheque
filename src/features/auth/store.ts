import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import { UserSchema } from "./api";
import type { User } from "./api";

const persistedAuth = z.object({ user: UserSchema.nullable() });
type AuthState = { user: User | null; login: (user: User) => void; logout: () => void };

export const useAuthStore = create<AuthState>()(persist((set) => ({
  user: null,
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
}), {
  name: "mediatheque-auth",
  partialize: ({ user }) => ({ user }),
  merge: (saved, current) => {
    const result = persistedAuth.safeParse(saved);
    return result.success ? { ...current, ...result.data } : current;
  },
}));

export function useCurrentUser(): User {
  const user = useAuthStore((state) => state.user);
  if (!user) throw new Error("Vous devez être connecté.");
  return user;
}

