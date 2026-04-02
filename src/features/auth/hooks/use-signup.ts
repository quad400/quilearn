"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authService } from "@/features/auth/auth.service";
import type { SignupFormValues } from "@/features/auth/schemas/auth.schemas";

export function useSignup() {
  const router = useRouter();

  const signup = useMutation({
    mutationFn: (values: SignupFormValues) =>
      authService.signUp({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        username: values.username,
      }),
    onSuccess: (data) => {
      if (data.session) {
        router.replace("/home");
        router.refresh();
        return;
      }
      toast.message("Check your email to confirm your account.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const google = useMutation({
    mutationFn: async () => {
      const { error } = await authService.signUpWithGoogle();
      if (error) throw new Error(error.message);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { signup, google };
}
