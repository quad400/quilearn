"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { notificationsService } from "@/features/notifications/notifications.service";
import type { NotificationRow } from "@/features/notifications/types";
import { createClient } from "@/lib/supabase/client";
import { useSessionStore } from "@/stores/session.store";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (userId: string) => ["notifications", userId] as const,
};

export type { NotificationRow } from "@/features/notifications/types";

export function useNotifications() {
  const user = useSessionStore((s) => s.user);
  const userId = user?.id ?? "";
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: notificationKeys.list(userId),
    enabled: Boolean(userId),
    queryFn: () => notificationsService.listForUser(userId),
  });

  useEffect(() => {
    if (!userId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `recipient_id=eq.${userId}`,
        },
        (payload) => {
          const row = payload.new as NotificationRow;
          queryClient.setQueryData<NotificationRow[]>(
            notificationKeys.list(userId),
            (prev) => (prev ? [row, ...prev] : [row]),
          );
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient, userId]);

  const unread = (query.data ?? []).filter((n) => !n.read).length;

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationsService.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.list(userId) });
    },
  });

  return {
    ...query,
    unread,
    markRead: (id: string) => markReadMutation.mutate(id),
  };
}
