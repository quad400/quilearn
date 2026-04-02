"use client";

import { Loader2 } from "lucide-react";
import { useCallback } from "react";

import { Button } from "@/components/ui/button";
import { DeckContainer } from "@/features/decks/components/deck-container";
import { useAddNuggetToDeck } from "@/features/feed/hooks/use-add-nugget-to-deck";
import { useFeedByCategory } from "@/features/feed/hooks/use-feed";
import type { NuggetRow } from "@/features/nuggets/types";
import { useSessionStore } from "@/stores/session.store";

export function HomeFeed() {
  const user = useSessionStore((s) => s.user);
  const userId = user?.id ?? "";
  const {
    byCategory,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
    isError,
    error,
    feedProgressPaused,
    setFeedProgressPaused,
  } = useFeedByCategory();

  const swipeToDeck = useAddNuggetToDeck(userId);

  const onSwipe = useCallback(
    (n: NuggetRow) => {
      swipeToDeck.mutate(n);
    },
    [swipeToDeck],
  );

  if (!userId) {
    return (
      <p className="text-sm text-muted-foreground">Sign in to see your feed.</p>
    );
  }

  if (isPending) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        {error instanceof Error ? error.message : "Could not load feed."}
      </p>
    );
  }

  const categories = Object.keys(byCategory);
  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-8 text-center">
        <p className="font-serif text-lg text-foreground">Your feed is empty</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Create a nugget or follow peers to see cards here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {categories.map((cat) => (
        <DeckContainer
          key={cat}
          category={cat}
          nuggets={byCategory[cat] ?? []}
          onSwipeToDeck={onSwipe}
          progressPaused={feedProgressPaused}
          onToggleProgress={() => setFeedProgressPaused(!feedProgressPaused)}
        />
      ))}
      {hasNextPage ? (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="outline"
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
          >
            {isFetchingNextPage ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Loading…
              </>
            ) : (
              "Load more"
            )}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
