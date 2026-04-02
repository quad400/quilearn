import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const signupSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  username: z.string().min(1, "Username is required"),
  email: z.string().min(1, "Email is required").email("Invalid email"),
  password: z.string().min(8, "At least 8 characters"),
});

export type SignupFormValues = z.infer<typeof signupSchema>;

export const resetEmailSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email"),
});

export type ResetEmailFormValues = z.infer<typeof resetEmailSchema>;

export const newPasswordSchema = z
  .object({
    password: z.string().min(8, "At least 8 characters"),
    confirm: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

export type NewPasswordFormValues = z.infer<typeof newPasswordSchema>;
