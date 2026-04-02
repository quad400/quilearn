import { z } from "zod";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const createNuggetSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    body: z.string().min(1, "Body is required"),
    courseTag: z.string().optional(),
    topicTag: z.string().optional(),
    confidence: z.enum(["low", "medium", "high"]),
    visibility: z.enum(["private", "buddies", "public"]),
    allowFork: z.boolean(),
    imageFile: z.custom<File | undefined>().optional(),
  })
  .superRefine((data, ctx) => {
    const f = data.imageFile;
    if (!f) return;
    if (f.size > MAX_IMAGE_BYTES) {
      ctx.addIssue({
        code: "custom",
        message: "Image must be 5MB or smaller",
        path: ["imageFile"],
      });
    }
    if (!["image/png", "image/jpeg"].includes(f.type)) {
      ctx.addIssue({
        code: "custom",
        message: "Only PNG or JPEG images are allowed",
        path: ["imageFile"],
      });
    }
  });

export type CreateNuggetFormValues = z.infer<typeof createNuggetSchema>;
