import { z } from "zod";

export const tagFilterSchema = z.object({
  tag: z.string().min(1, "Enter a tag"),
});

export type TagFilterFormValues = z.infer<typeof tagFilterSchema>;
