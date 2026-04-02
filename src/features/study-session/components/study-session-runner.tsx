"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NuggetCard } from "@/features/nuggets/components/nugget-card";
import type { NuggetRow } from "@/features/nuggets/types";
import { createClient } from "@/lib/supabase/client";
import { useStudyStore } from "@/stores/study.store";

import { useStudySessionChannel } from "../hooks/use-study-session-channel";

export type StudySessionRunnerProps = {
  sessionId: string;
  deckId: string;
  deckName: string;
  mode: "solo" | "group";
  nuggets: NuggetRow[];
  initialNuggetId: string | null;
  reviewedNuggetIds: string[];
};

function startIndexForNuggets(
  nuggets: NuggetRow[],
  initialNuggetId: string | null,
) {
  if (nuggets.length === 0 || !initialNuggetId) return 0;
  const i = nuggets.findIndex((n) => n.id === initialNuggetId);
  return i >= 0 ? i : 0;
}

async function upsertReviewed(
  sessionId: string,
  userId: string,
  nuggetId: string,
) {
  const supabase = createClient();
  const { error } = await supabase.from("study_session_progress").upsert(
    {
      session_id: sessionId,
      user_id: userId,
      nugget_id: nuggetId,
      reviewed_at: new Date().toISOString(),
    },
    { onConflict: "session_id,user_id,nugget_id" },
  );
  if (error) throw error;
}

export function StudySessionRunner({
  sessionId,
  deckId,
  deckName,
  mode,
  nuggets,
  initialNuggetId,
  reviewedNuggetIds: initialReviewed,
}: StudySessionRunnerProps) {
  const setActiveCardIndex = useStudyStore((s) => s.setActiveCardIndex);
  const muted = useStudyStore((s) => s.sessionMuted);
  const setMuted = useStudyStore((s) => s.setSessionMuted);
  const markerActive = useStudyStore((s) => s.markerActive);
  const setMarkerActive = useStudyStore((s) => s.setMarkerActive);
  const [index, setIndex] = useState(() =>
    startIndexForNuggets(nuggets, initialNuggetId),
  );
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(
    () => new Set(initialReviewed),
  );
  const [phase, setPhase] = useState<"study" | "complete">("study");
  const [saving, setSaving] = useState(false);

  const isGroup = mode === "group";
  const { presence } = useStudySessionChannel(sessionId, isGroup);

  const current = nuggets[index] ?? null;
  const total = nuggets.length;
  const reviewedCount = reviewedIds.size;

  const progressPct = useMemo(() => {
    if (total === 0) return 0;
    return Math.round(((index + 1) / total) * 100);
  }, [index, total]);

  useEffect(() => {
    setActiveCardIndex(index);
  }, [index, setActiveCardIndex]);

  useEffect(() => {
    if (!isGroup) {
      setMuted(false);
      setMarkerActive(false);
    }
  }, [isGroup, setMarkerActive, setMuted]);

  const handleNext = useCallback(async () => {
    if (!current || saving || phase !== "study") return;
    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Sign in required.");
        return;
      }
      await upsertReviewed(sessionId, user.id, current.id);
      setReviewedIds((prev) => new Set([...prev, current.id]));

      if (index >= total - 1) {
        setPhase("complete");
      } else {
        setIndex((i) => i + 1);
      }
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Could not save your progress.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }, [current, index, phase, saving, sessionId, total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== "study" || total === 0 || saving) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        void handleNext();
      }
      if (e.key === "ArrowLeft" && index > 0) {
        e.preventDefault();
        setIndex((i) => i - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleNext, index, phase, saving, total]);

  if (total === 0) {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="font-serif text-lg">No cards in this deck</CardTitle>
          <CardDescription>
            Add nuggets from your feed, then start a session again.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href={`/study/${deckId}`}>Back to deck</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (phase === "complete") {
    return (
      <div className="mx-auto max-w-xl space-y-6">
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-full bg-primary/15">
              <CheckCircle2 className="size-8 text-primary" aria-hidden />
            </div>
            <CardTitle className="font-serif text-2xl">You&apos;re done</CardTitle>
            <CardDescription className="text-base text-muted-foreground">
              You reviewed {Math.min(reviewedCount, total)} of {total} cards in{" "}
              <span className="font-medium text-foreground">{deckName}</span>.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setPhase("study");
                setIndex(0);
              }}
            >
              Review again
            </Button>
            <Button asChild>
              <Link href="/study">Back to Study</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentReviewed = current ? reviewedIds.has(current.id) : false;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {deckName}
          </p>
          <h1 className="font-serif text-2xl tracking-tight">
            {isGroup ? "Group study" : "Solo study"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Card {index + 1} of {total}
            <span className="mx-2 text-border">·</span>
            {reviewedCount} reviewed
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/study">End</Link>
        </Button>
      </div>

      <div
        className="h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={index + 1}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label="Position in deck"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {isGroup ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Live room</CardTitle>
            <CardDescription>
              Presence: {presence.length} connected
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={muted ? "secondary" : "outline"}
              size="sm"
              onClick={() => setMuted(!muted)}
            >
              {muted ? "Unmute" : "Mute"}
            </Button>
            <Button
              type="button"
              variant={markerActive ? "default" : "outline"}
              size="sm"
              onClick={() => setMarkerActive(!markerActive)}
            >
              Marker
            </Button>
            <Button type="button" variant="outline" size="sm" disabled>
              Add friends
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <div className="min-h-[280px]">
        {current ? (
          <NuggetCard nugget={current} variant="grid" className="shadow-lg" />
        ) : null}
      </div>

      {current ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {currentReviewed ? (
              <span className="text-primary">Marked reviewed</span>
            ) : (
              "Use Next to save progress on this card."
            )}
            <span className="ml-2 hidden sm:inline">← → keys</span>
          </p>
        </div>
      ) : null}

      <div className="flex gap-3 flex-row items-center justify-between">
        <Button
          type="button"
          variant="outline"
          disabled={index === 0 || saving}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="sm:w-40"
        >
          <ChevronLeft className="mr-1 size-4" aria-hidden />
          Previous
        </Button>

        <Button
          type="button"
          disabled={saving || !current}
          onClick={() => void handleNext()}
          className="sm:min-w-[200px]"
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Saving…
            </>
          ) : index >= total - 1 ? (
            <>
              Finish
              <CheckCircle2 className="ml-2 size-4" aria-hidden />
            </>
          ) : (
            <>
              Next
              <ChevronRight className="ml-2 size-4" aria-hidden />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
