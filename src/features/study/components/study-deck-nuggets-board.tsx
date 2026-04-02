"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { NuggetCard } from "@/features/nuggets/components/nugget-card";
import type { NuggetRow } from "@/features/nuggets/types";
import { cn } from "@/lib/utils";

export type StudyDeckNuggetItem = {
  key: string;
  deckId: string;
  deckName: string;
  category: string;
  addedAt: string;
  nugget: NuggetRow;
};

type Props = {
  items: StudyDeckNuggetItem[];
};

export function StudyDeckNuggetsBoard({ items }: Props) {
  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category));
    return ["All", ...[...set].sort((a, b) => a.localeCompare(b))];
  }, [items]);

  const [active, setActive] = useState<string>("All");

  const filtered = useMemo(() => {
    if (active === "All") return items;
    return items.filter((i) => i.category === active);
  }, [items, active]);

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-12 text-center text-sm text-muted-foreground">
        No cards in your decks yet. Swipe nuggets from the home feed into a deck to see them here.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative -mx-1">
        <div
          className="flex gap-2 overflow-x-auto pb-2 pt-1 [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border"
          role="tablist"
          aria-label="Filter by deck category"
        >
          {categories.map((cat) => {
            const isActive = active === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(cat)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">
          No cards in this category.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <li key={item.key} className="flex flex-col">
              <Link
                href={`/study/${item.deckId}`}
                className="group block h-full rounded-xl outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex h-full flex-col overflow-hidden rounded-xl border border-transparent transition group-hover:border-primary/20">
                  <NuggetCard nugget={item.nugget} variant="grid" />
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 bg-muted/20 px-3 py-2 text-[11px] text-muted-foreground">
                    <Badge variant="secondary" className="text-[10px] font-normal">
                      {item.deckName}
                    </Badge>
                    <span className="truncate">{item.category}</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
