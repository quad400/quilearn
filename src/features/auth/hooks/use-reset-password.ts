"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { authService } from "@/features/auth/auth.service";
import type {
  NewPasswordFormValues,
  ResetEmailFormValues,
} from "@/features/auth/schemas/auth.schemas";

export function useSendResetEmail() {
  return useMutation({
    mutationFn: (values: ResetEmailFormValues) =>
      authService.sendPasswordResetEmail(values.email),
    onSuccess: () => {
      toast.success("Check your email for a reset link.");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdatePasswordAfterRecovery() {
  return useMutation({
    mutationFn: (values: NewPasswordFormValues) =>
      authService.updatePassword(values.password),
    onSuccess: () => {
      toast.success("Password updated. You can sign in.");
      window.location.href = "/login";
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
