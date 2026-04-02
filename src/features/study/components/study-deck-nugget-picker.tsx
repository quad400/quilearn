"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { NuggetCard } from "@/features/nuggets/components/nugget-card";
import type { NuggetRow } from "@/features/nuggets/types";
import { cn } from "@/lib/utils";

type Props = {
  deckId: string;
  nuggets: NuggetRow[];
};

export function StudyDeckNuggetPicker({ deckId, nuggets }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Tap a card to select it, then choose solo or group study.
      </p>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {nuggets.map((n) => {
          const isSelected = selectedId === n.id;
          return (
            <li key={n.id} className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() =>
                  setSelectedId((prev) => (prev === n.id ? null : n.id))
                }
                className={cn(
                  "w-full rounded-xl text-left outline-none transition-[box-shadow,transform] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  isSelected
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                    : "hover:ring-1 hover:ring-border",
                )}
                aria-pressed={isSelected}
                aria-label={`Select card: ${n.title}`}
              >
                <NuggetCard nugget={n} variant="grid" />
              </button>
              {isSelected ? (
                <div className="flex flex-col gap-2 flex-row">
                  <Button className="flex-1" asChild>
                    <Link
                      href={`/study/session/new?deck=${deckId}&nugget=${n.id}&mode=solo`}
                    >
                      Study alone
                    </Link>
                  </Button>
                  <Button variant="secondary" className="flex-1" asChild>
                    <Link
                      href={`/study/session/new?deck=${deckId}&nugget=${n.id}&mode=group`}
                    >
                      Study with group
                    </Link>
                  </Button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
