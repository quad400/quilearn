"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  createNuggetSchema,
  type CreateNuggetFormValues,
} from "@/features/nuggets/schemas/create-nugget.schema";
import { nuggetsService } from "@/features/nuggets/nuggets.service";
import { nuggetKeys } from "@/features/nuggets/queries";
import { useSessionStore } from "@/stores/session.store";

const defaultValues: CreateNuggetFormValues = {
  title: "",
  body: "",
  courseTag: "",
  topicTag: "",
  confidence: "medium",
  visibility: "public",
  allowFork: true,
  imageFile: undefined,
};

export function useCreateNuggetForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useSessionStore((s) => s.user);

  const form = useForm<CreateNuggetFormValues>({
    resolver: zodResolver(createNuggetSchema),
    defaultValues,
  });

  const mutation = useMutation({
    mutationFn: async (values: CreateNuggetFormValues) => {
      if (!user) throw new Error("You must be signed in.");
      let imageUrl: string | null = null;
      if (values.imageFile) {
        imageUrl = await nuggetsService.uploadNuggetImage(
          values.imageFile,
          user.id,
        );
      }
      await nuggetsService.createNugget(user.id, values, imageUrl);
    },
    onSuccess: () => {
      if (user) {
        queryClient.invalidateQueries({ queryKey: nuggetKeys.feed(user.id) });
        queryClient.invalidateQueries({ queryKey: nuggetKeys.all });
      }
      toast.success("Nugget published");
      router.push("/home");
      router.refresh();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return {
    form,
    onSubmit: form.handleSubmit((values) => mutation.mutate(values)),
    isSubmitting: mutation.isPending,
  };
}
