import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { StudyDeckNuggetPicker } from "@/features/study/components/study-deck-nugget-picker";
import type { NuggetRow } from "@/features/nuggets/types";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeftIcon } from "lucide-react";

type Props = { params: Promise<{ categoryId: string }> };

export default async function StudyCategoryPage({ params }: Props) {
  const { categoryId } = await params;
  const supabase = await createClient();

  const { data: deck } = await supabase
    .from("decks")
    .select("id, name, category")
    .eq("id", categoryId)
    .maybeSingle();

  if (!deck) notFound();

  const { data: deckNuggetRows } = await supabase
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
    .eq("deck_id", categoryId)
    .order("added_at", { ascending: false });

  type Row = { added_at: string; nuggets: NuggetRow | null };
  const nuggetsInDeck: NuggetRow[] = ((deckNuggetRows ?? []) as Row[])
    .map((row) => row.nuggets)
    .filter((n): n is NuggetRow => n != null);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-start gap-3">
        <Button variant="ghost" size="icon" className="mt-0.5 shrink-0" asChild>
          <Link href="/study" aria-label="Back to study">
            <ArrowLeftIcon className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="font-serif text-2xl tracking-tight">{deck.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {deck.category ?? "Deck"}
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-serif text-lg text-foreground">
          In this deck
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            ({nuggetsInDeck.length}{" "}
            {nuggetsInDeck.length === 1 ? "card" : "cards"})
          </span>
        </h2>
        {nuggetsInDeck.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
            No nuggets in this deck yet. Swipe cards into it from your home feed.
          </p>
        ) : (
          <StudyDeckNuggetPicker deckId={categoryId} nuggets={nuggetsInDeck} />
        )}
      </section>

      {nuggetsInDeck.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Add cards to this deck from the feed before starting a session.
        </p>
      ) : null}
    </div>
  );
}
