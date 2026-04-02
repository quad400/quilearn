import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  StudyDeckNuggetsBoard,
  type StudyDeckNuggetItem,
} from "@/features/study/components/study-deck-nuggets-board";
import type { NuggetRow } from "@/features/nuggets/types";
import { createClient } from "@/lib/supabase/server";

export default async function StudyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: decks } = user
    ? await supabase
        .from("decks")
        .select("id, name, category, created_at")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  const deckIds = decks?.map((d) => d.id) ?? [];

  const { data: deckNuggetRows } =
    user && deckIds.length > 0
      ? await supabase
          .from("deck_nuggets")
          .select(
            `
            added_at,
            deck_id,
            decks ( id, name, category ),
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
          .in("deck_id", deckIds)
          .order("added_at", { ascending: false })
      : { data: null };

  type Raw = {
    added_at: string;
    deck_id: string;
    decks: { id: string; name: string; category: string | null } | null;
    nuggets: NuggetRow | null;
  };

  const items: StudyDeckNuggetItem[] = ((deckNuggetRows ?? []) as Raw[])
    .map((row) => {
      const n = row.nuggets;
      const d = row.decks;
      if (!n?.id || !d) return null;
      const category = d.category?.trim() || "Uncategorized";
      return {
        key: `${row.deck_id}-${n.id}`,
        deckId: row.deck_id,
        deckName: d.name,
        category,
        addedAt: row.added_at,
        nugget: n,
      };
    })
    .filter((x): x is StudyDeckNuggetItem => x != null);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-1">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Study</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cards you&apos;ve saved to decks — filter by category, then open a deck to study.
        </p>
      </div>
      {!user ? (
        <p className="text-sm text-muted-foreground">Sign in to see decks.</p>
      ) : !decks?.length ? (
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-lg">No decks yet</CardTitle>
            <CardDescription>
              Swipe nuggets from your feed into a deck, then come back here.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <StudyDeckNuggetsBoard items={items} />
      )}
    </div>
  );
}
