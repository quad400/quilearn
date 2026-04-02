"use client";

import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { FEED_PAGE_SIZE, feedService } from "@/features/feed/feed.service";
import { nuggetKeys } from "@/features/nuggets/queries";
import type { NuggetRow } from "@/features/nuggets/types";
import { useSessionStore } from "@/stores/session.store";
import { useStudyStore } from "@/stores/study.store";

export function useFeedByCategory() {
  const user = useSessionStore((s) => s.user);
  const userId = user?.id ?? "";
  const queryClient = useQueryClient();
  const feedProgressPaused = useStudyStore((s) => s.feedProgressPaused);
  const setFeedProgressPaused = useStudyStore((s) => s.setFeedProgressPaused);

  const query = useInfiniteQuery({
    queryKey: nuggetKeys.feed(userId),
    enabled: Boolean(userId),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      return feedService.fetchFeedPage({
        cursor: pageParam,
        userId,
      });
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage.length || lastPage.length < FEED_PAGE_SIZE) return undefined;
      const last = lastPage[lastPage.length - 1];
      return last?.created_at ?? undefined;
    },
  });

  useEffect(() => {
    if (feedProgressPaused) return;
    const id = window.setInterval(() => {
      queryClient.invalidateQueries({ queryKey: nuggetKeys.feed(userId) });
    }, 30_000);
    return () => window.clearInterval(id);
  }, [feedProgressPaused, queryClient, userId]);

  const pages = query.data?.pages.flat() ?? [];
  const byCategory = pages.reduce<Record<string, NuggetRow[]>>((acc, n) => {
    const key = n.course_tag || "General";
    if (!acc[key]) acc[key] = [];
    acc[key].push(n);
    return acc;
  }, {});

  return {
    ...query,
    byCategory,
    feedProgressPaused,
    setFeedProgressPaused,
  };
}
