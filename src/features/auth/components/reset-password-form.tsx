"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  useSendResetEmail,
  useUpdatePasswordAfterRecovery,
} from "@/features/auth/hooks/use-reset-password";
import {
  newPasswordSchema,
  resetEmailSchema,
  type NewPasswordFormValues,
  type ResetEmailFormValues,
} from "@/features/auth/schemas/auth.schemas";
import { createClient } from "@/lib/supabase/client";

export function ResetPasswordForm() {
  const [recoveryMode, setRecoveryMode] = useState(false);
  const sendReset = useSendResetEmail();
  const updatePassword = useUpdatePasswordAfterRecovery();

  const emailForm = useForm<ResetEmailFormValues>({
    resolver: zodResolver(resetEmailSchema),
    defaultValues: { email: "" },
  });

  const passwordForm = useForm<NewPasswordFormValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "", confirm: "" },
  });

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setRecoveryMode(true);
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryMode(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const loading =
    sendReset.isPending || updatePassword.isPending;

  if (recoveryMode) {
    return (
      <Form {...passwordForm}>
        <form
          onSubmit={passwordForm.handleSubmit((values) =>
            updatePassword.mutate(values),
          )}
          className="space-y-4"
        >
          <FormField
            control={passwordForm.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={passwordForm.control}
            name="confirm"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {updatePassword.isPending ? "Updating…" : "Set new password"}
          </Button>
        </form>
      </Form>
    );
  }

  return (
    <Form {...emailForm}>
      <form
        onSubmit={emailForm.handleSubmit((values) => sendReset.mutate(values))}
        className="space-y-4"
      >
        <FormField
          control={emailForm.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {sendReset.isPending ? "Sending…" : "Send reset link"}
        </Button>
      </form>
    </Form>
  );
}
