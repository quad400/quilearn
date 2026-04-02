import type { NuggetRow } from "@/features/nuggets/types";
import { createClient } from "@/lib/supabase/client";

const PAGE = 12;

async function getNuggetIdsInUserDecks(
  userId: string,
): Promise<string[]> {
  const supabase = createClient();
  const { data: decks, error: decksErr } = await supabase
    .from("decks")
    .select("id")
    .eq("owner_id", userId);
  if (decksErr) throw new Error(decksErr.message);

  const deckIds = decks?.map((d) => d.id) ?? [];
  if (deckIds.length === 0) return [];

  const { data: links, error: linksErr } = await supabase
    .from("deck_nuggets")
    .select("nugget_id")
    .in("deck_id", deckIds);
  if (linksErr) throw new Error(linksErr.message);

  return [...new Set(links?.map((l) => l.nugget_id) ?? [])];
}

export const feedService = {
  /**
   * Feed excludes nuggets the user has already swiped into any of their decks.
   */
  async fetchFeedPage(params: {
    cursor: string | null;
    userId: string;
  }): Promise<NuggetRow[]> {
    const supabase = createClient();
    const excludedIds = await getNuggetIdsInUserDecks(params.userId);

    let q = supabase
      .from("nuggets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(PAGE);

    if (excludedIds.length > 0) {
      q = q.not(
        "id",
        "in",
        `(${excludedIds.join(",")})`,
      );
    }
    if (params.cursor) {
      q = q.lt("created_at", params.cursor);
    }
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []) as NuggetRow[];
  },

  /**
   * Idempotent: if this nugget is already in the target deck, returns { added: false }.
   */
  async addNuggetToDeck(
    userId: string,
    nugget: NuggetRow,
  ): Promise<{ added: boolean }> {
    const supabase = createClient();
    const { data: existing, error: fetchErr } = await supabase
      .from("decks")
      .select("id")
      .eq("owner_id", userId)
      .limit(1)
      .maybeSingle();
    if (fetchErr) throw new Error(fetchErr.message);

    let targetDeck = existing?.id as string | undefined;
    if (!targetDeck) {
      const { data: created, error: createErr } = await supabase
        .from("decks")
        .insert({
          owner_id: userId,
          name: "My deck",
          category: nugget.course_tag || "General",
        })
        .select("id")
        .single();
      if (createErr) throw new Error(createErr.message);
      targetDeck = created.id;
    }

    const { data: alreadyLinked, error: linkCheckErr } = await supabase
      .from("deck_nuggets")
      .select("deck_id")
      .eq("deck_id", targetDeck)
      .eq("nugget_id", nugget.id)
      .maybeSingle();
    if (linkCheckErr) throw new Error(linkCheckErr.message);
    if (alreadyLinked) {
      return { added: false };
    }

    const { error: linkErr } = await supabase.from("deck_nuggets").insert({
      deck_id: targetDeck,
      nugget_id: nugget.id,
    });
    if (linkErr) throw new Error(linkErr.message);
    return { added: true };
  },
};

export const FEED_PAGE_SIZE = PAGE;
