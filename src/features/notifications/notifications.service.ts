import type { NotificationRow } from "@/features/notifications/types";
import { createClient } from "@/lib/supabase/client";

export const notificationsService = {
  async listForUser(recipientId: string, limit = 50): Promise<NotificationRow[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("recipient_id", recipientId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return (data ?? []) as NotificationRow[];
  },

  async markRead(id: string): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", id);
    if (error) throw new Error(error.message);
  },
};
