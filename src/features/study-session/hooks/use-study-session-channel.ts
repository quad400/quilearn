"use client";

import type { RealtimeChannel } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { useSessionStore } from "@/stores/session.store";

export function useStudySessionChannel(sessionId: string, enabled: boolean) {
  const user = useSessionStore((s) => s.user);
  const [presence, setPresence] = useState<{ userId: string }[]>([]);

  useEffect(() => {
    if (!enabled || !sessionId || !user) return;

    const supabase = createClient();
    const channel: RealtimeChannel = supabase.channel(`study:${sessionId}`, {
      config: { presence: { key: user.id } },
    });

    channel.on("presence", { event: "sync" }, () => {
      const state = channel.presenceState();
      const ids = Object.keys(state).map((key) => ({ userId: key }));
      setPresence(ids);
    })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ user_id: user.id });
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [enabled, sessionId, user]);

  return { presence };
}
