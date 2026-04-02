export type NotificationRow = {
  id: string;
  recipient_id: string;
  type: string;
  payload: Record<string, unknown>;
  read: boolean;
  created_at: string;
};
