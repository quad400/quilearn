"use client";

import { useEffect } from "react";

import { createClient } from "@/lib/supabase/client";
import { useSessionStore } from "@/stores/session.store";

export function SessionHydrator() {
  const setUser = useSessionStore((s) => s.setUser);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [setUser]);

  return null;
}
