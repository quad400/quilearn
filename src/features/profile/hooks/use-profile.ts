"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  profileSchema,
  type ProfileFormValues,
} from "@/features/profile/schemas/profile.schema";
import { profileService } from "@/features/profile/profile.service";
import { useSessionStore } from "@/stores/session.store";

export const profileKeys = {
  detail: (userId: string) => ["profile", userId] as const,
};

export function useProfileQuery() {
  const user = useSessionStore((s) => s.user);
  const userId = user?.id ?? "";

  return useQuery({
    queryKey: profileKeys.detail(userId),
    queryFn: () => profileService.getProfile(userId),
    enabled: Boolean(userId),
  });
}

export function useProfileForm() {
  const user = useSessionStore((s) => s.user);
  const userId = user?.id ?? "";
  const queryClient = useQueryClient();
  const profileQuery = useProfileQuery();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "",
      username: "",
    },
  });

  useEffect(() => {
    const row = profileQuery.data;
    if (row) {
      form.reset({
        fullName: row.full_name ?? "",
        username: row.username ?? "",
      });
    }
  }, [profileQuery.data, form]);

  const save = useMutation({
    mutationFn: (values: ProfileFormValues) => {
      if (!user) throw new Error("Not signed in");
      return profileService.upsertProfile({
        userId: user.id,
        fullName: values.fullName ?? "",
        username: values.username ?? "",
      });
    },
    onSuccess: () => {
      toast.success("Profile saved");
      queryClient.invalidateQueries({ queryKey: profileKeys.detail(userId) });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return {
    form,
    onSubmit: form.handleSubmit((v) => save.mutate(v)),
    isSubmitting: save.isPending,
    isLoadingProfile: profileQuery.isPending,
  };
}

export function useSignOut() {
  return useMutation({
    mutationFn: () => profileService.signOut(),
    onSuccess: () => {
      window.location.href = "/login";
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
