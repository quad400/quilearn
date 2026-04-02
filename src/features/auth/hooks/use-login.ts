"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authService } from "@/features/auth/auth.service";
import type { LoginFormValues } from "@/features/auth/schemas/auth.schemas";

export function useLogin(redirectTo: string) {
  const router = useRouter();

  const login = useMutation({
    mutationFn: (values: LoginFormValues) =>
      authService.signInWithPassword(values.email, values.password),
    onSuccess: () => {
      router.replace(redirectTo);
      router.refresh();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const google = useMutation({
    mutationFn: async () => {
      const { error } = await authService.signInWithGoogle(redirectTo);
      if (error) throw new Error(error.message);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { login, google };
}
