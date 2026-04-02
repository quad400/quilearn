"use client";

import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { feedService } from "@/features/feed/feed.service";
import { nuggetKeys } from "@/features/nuggets/queries";
import type { NuggetRow } from "@/features/nuggets/types";

export function useAddNuggetToDeck(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (nugget: NuggetRow) =>
      feedService.addNuggetToDeck(userId, nugget),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: nuggetKeys.feed(userId) });
    },
    onSuccess: (result, nugget) => {
      if (result.added) {
        queryClient.setQueryData<InfiniteData<NuggetRow[]>>(
          nuggetKeys.feed(userId),
          (old) => {
            if (!old) return old;
            return {
              ...old,
              pages: old.pages.map((page) =>
                page.filter((row) => row.id !== nugget.id),
              ),
            };
          },
        );
      }
      queryClient.invalidateQueries({ queryKey: nuggetKeys.feed(userId) });
      queryClient.invalidateQueries({ queryKey: ["decks", "default", userId] });
      if (result.added) {
        toast.success("Added to your deck");
      } else {
        toast.message("Already in this deck");
      }
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
