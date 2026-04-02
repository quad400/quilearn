"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { useDebounce } from "@/hooks/use-debounce";
import { nuggetKeys } from "@/features/nuggets/queries";
import { nuggetsService } from "@/features/nuggets/nuggets.service";
import type { NuggetRow } from "@/features/nuggets/types";
import { useSessionStore } from "@/stores/session.store";

export const publicSearchKeys = {
  results: (q: string, tagsKey: string) =>
    ["public-search", q, tagsKey] as const,
};

export function usePublicSearch() {
  const user = useSessionStore((s) => s.user);
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const debounced = useDebounce(q, 300);
  const [tags, setTags] = useState<string[]>([]);

  const tagsKey = useMemo(() => tags.slice().sort().join(","), [tags]);

  const canSearch =
    debounced.trim().length >= 2 || tags.length > 0;

  const search = useQuery({
    queryKey: publicSearchKeys.results(debounced.trim(), tagsKey),
    enabled: canSearch,
    queryFn: () =>
      nuggetsService.searchPublicNuggets({
        debouncedQuery: debounced,
        tags,
      }),
  });

  const fork = useMutation({
    mutationFn: (n: NuggetRow) => {
      if (!user) throw new Error("Sign in to fork");
      return nuggetsService.forkNugget(n, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: nuggetKeys.all });
      if (user) {
        queryClient.invalidateQueries({ queryKey: nuggetKeys.feed(user.id) });
      }
      toast.success("Fork created — find it in your feed");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const addTag = (raw: string) => {
    const t = raw.trim();
    if (t && !tags.includes(t)) setTags((prev) => [...prev, t]);
  };

  const removeTag = (t: string) => {
    setTags((prev) => prev.filter((x) => x !== t));
  };

  return {
    q,
    setQ,
    tags,
    addTag,
    removeTag,
    canSearch,
    ...search,
    fork: fork.mutate,
    isForking: fork.isPending,
  };
}
