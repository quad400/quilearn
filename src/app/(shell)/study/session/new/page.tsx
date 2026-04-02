"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";

/** Dedupes session creation when the effect runs twice (React Strict Mode). */
const pendingByKey = new Map<string, Promise<{ sessionId: string }>>();

function sessionKey(deckId: string, nuggetId: string | null, mode: string) {
  return `${deckId}:${nuggetId ?? ""}:${mode}`;
}

async function createStudySession(
  deckId: string,
  nuggetId: string | null,
): Promise<{ sessionId: string }> {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("SIGN_IN_REQUIRED");
  }

  const { data, error: insertErr } = await supabase
    .from("study_sessions")
    .insert({
      host_id: user.id,
      category_id: deckId,
      nugget_id: nuggetId ?? null,
      status: "active",
    })
    .select("id")
    .single();

  if (insertErr) throw insertErr;
  if (!data?.id) throw new Error("No session was created.");

  const { error: participantErr } = await supabase
    .from("session_participants")
    .insert({
      session_id: data.id,
      user_id: user.id,
    });

  if (participantErr) throw participantErr;

  return { sessionId: data.id };
}

function SessionCreator() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deckId = searchParams.get("deck");
  const nuggetId = searchParams.get("nugget");
  const mode = searchParams.get("mode") ?? "solo";

  const [attempt, setAttempt] = useState(0);

  const [ui, setUi] = useState<
    | { status: "missing_deck" }
    | { status: "working"; step: "auth" | "session" }
    | { status: "needs_sign_in" }
    | { status: "error"; message: string }
  >(() =>
    deckId
      ? { status: "working", step: "auth" }
      : { status: "missing_deck" },
  );

  const key = useMemo(
    () => (deckId ? sessionKey(deckId, nuggetId, mode) : null),
    [deckId, nuggetId, mode],
  );

  useEffect(() => {
    if (!deckId) {
      setUi({ status: "missing_deck" });
      return;
    }

    let cancelled = false;
    setUi({ status: "working", step: "auth" });

    const run = async () => {
      if (!key) return;

      let promise = pendingByKey.get(key);
      if (!promise) {
        promise = createStudySession(deckId, nuggetId).finally(() => {
          pendingByKey.delete(key);
        });
        pendingByKey.set(key, promise);
      }

      try {
        const { sessionId } = await promise;
        if (cancelled) return;
        setUi({ status: "working", step: "session" });
        const nuggetQ = nuggetId
          ? `&nugget=${encodeURIComponent(nuggetId)}`
          : "";
        router.replace(
          `/study/session/${sessionId}?mode=${encodeURIComponent(mode)}${nuggetQ}`,
        );
      } catch (e) {
        if (cancelled) return;
        const raw = e instanceof Error ? e.message : "Could not start session";
        if (raw === "SIGN_IN_REQUIRED") {
          setUi({ status: "needs_sign_in" });
          toast.message("Sign in to start a study session.");
          return;
        }
        setUi({ status: "error", message: raw });
        toast.error(raw);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [deckId, nuggetId, mode, key, router, attempt]);

  if (ui.status === "missing_deck") {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="font-serif text-lg">No deck selected</CardTitle>
          <CardDescription>
            Start from a deck and pick a card, or open Study from the app menu.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/study">Back to Study</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (ui.status === "needs_sign_in") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-lg">Sign in required</CardTitle>
          <CardDescription>
            You need an account to create a study session.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 sm:flex-row">
          <Button asChild>
            <Link href={`/login?redirect=${encodeURIComponent(`/study/session/new?${searchParams.toString()}`)}`}>
              Sign in
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/study">Cancel</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (ui.status === "error") {
    return (
      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="font-serif text-lg text-destructive">
            Couldn&apos;t start session
          </CardTitle>
          <CardDescription className="text-destructive/90">
            {ui.message}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            onClick={() => {
              if (key) pendingByKey.delete(key);
              setUi({ status: "working", step: "auth" });
              setAttempt((a) => a + 1);
            }}
          >
            Try again
          </Button>
          <Button variant="outline" asChild>
            <Link href="/study">Back to Study</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const stepLabel =
    ui.step === "auth"
      ? "Checking your account…"
      : "Creating your session…";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-1">
        <CardTitle className="font-serif text-lg">Starting session</CardTitle>
        <CardDescription>
          {mode === "group"
            ? "Preparing a room you can share with your group."
            : "Setting up a focused solo review."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 py-8">
        <Loader2
          className="size-10 animate-spin text-primary"
          aria-hidden
        />
        <p className="text-center text-sm text-muted-foreground">{stepLabel}</p>
        <p className="text-center text-xs text-muted-foreground">
          You&apos;ll be redirected when the room is ready.
        </p>
      </CardContent>
    </Card>
  );
}

export default function NewSessionPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Suspense
        fallback={
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-12">
              <Loader2 className="size-8 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading…</p>
            </CardContent>
          </Card>
        }
      >
        <SessionCreator />
      </Suspense>
    </div>
  );
}
