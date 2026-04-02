import type { User } from "@supabase/supabase-js";
import { create } from "zustand";

type SessionState = {
  user: User | null;
  setUser: (user: User | null) => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
