import { z } from "zod";

export const profileSchema = z.object({
  fullName: z.string().optional(),
  username: z.string().optional(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
