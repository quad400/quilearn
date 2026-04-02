import { notFound, redirect } from "next/navigation";

import { StudySessionRunner } from "@/features/study-session/components/study-session-runner";
import type { NuggetRow } from "@/features/nuggets/types";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string; nugget?: string }>;
};

export default async function StudySessionPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const modeRaw = typeof sp.mode === "string" ? sp.mode : "solo";
  const mode = modeRaw === "group" ? "group" : "solo";
  const nuggetFromUrl = typeof sp.nugget === "string" ? sp.nugget : null;

  const loginReturnQs = new URLSearchParams();
  if (mode !== "solo") loginReturnQs.set("mode", mode);
  if (nuggetFromUrl) loginReturnQs.set("nugget", nuggetFromUrl);
  const loginReturnPath = `/study/session/${id}${loginReturnQs.toString() ? `?${loginReturnQs}` : ""}`;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent(loginReturnPath)}`);
  }

  const { data: session, error: sessionErr } = await supabase
    .from("study_sessions")
    .select("id, category_id, nugget_id, status")
    .eq("id", id)
    .maybeSingle();

  if (sessionErr || !session?.category_id) notFound();

  const { data: participant } = await supabase
    .from("session_participants")
    .select("user_id")
    .eq("session_id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!participant) notFound();

  const deckId = session.category_id;

  const { data: deck } = await supabase
    .from("decks")
    .select("id, name")
    .eq("id", deckId)
    .maybeSingle();

  const { data: deckRows } = await supabase
    .from("deck_nuggets")
    .select(
      `
      added_at,
      nuggets (
        id,
        author_id,
        title,
        body,
        image_url,
        course_tag,
        topic_tag,
        confidence_level,
        visibility,
        allow_fork,
        forked_from,
        created_at
      )
    `,
    )
    .eq("deck_id", deckId)
    .order("added_at", { ascending: false });

  type Row = { added_at: string; nuggets: NuggetRow | null };
  const nuggets: NuggetRow[] = ((deckRows ?? []) as Row[])
    .map((row) => row.nuggets)
    .filter((n): n is NuggetRow => n != null);

  const { data: progressRows } = await supabase
    .from("study_session_progress")
    .select("nugget_id")
    .eq("session_id", id)
    .eq("user_id", user.id);

  const reviewedNuggetIds =
    progressRows?.map((r) => r.nugget_id).filter(Boolean) ?? [];

  const initialNuggetId = nuggetFromUrl ?? session.nugget_id ?? null;

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <StudySessionRunner
        sessionId={id}
        deckId={deckId}
        deckName={deck?.name ?? "Deck"}
        mode={mode}
        nuggets={nuggets}
        initialNuggetId={initialNuggetId}
        reviewedNuggetIds={reviewedNuggetIds}
      />
    </div>
  );
}
