"use client";

import { useDrag } from "@use-gesture/react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NuggetCard } from "@/features/nuggets/components/nugget-card";
import type { NuggetRow } from "@/features/nuggets/types";

const SWIPE_DOWN_THRESHOLD_PX = 72;
const MOUTH_FULL_OPEN_PX = SWIPE_DOWN_THRESHOLD_PX * 1.35;

type DeckContainerProps = {
  category: string;
  nuggets: NuggetRow[];
  onSwipeToDeck?: (nugget: NuggetRow) => void;
  progressPaused?: boolean;
  onToggleProgress?: () => void;
};

function DeckReceptacle({
  mouthOpen,
  isDragging,
}: {
  mouthOpen: number;
  isDragging: boolean;
}) {
  const ease = "cubic-bezier(0.34, 1.2, 0.64, 1)";
  const transition = isDragging ? "none" : `transform 0.45s ${ease}`;

  return (
    <div
      className="relative mx-auto w-full mt-16 md:mt-32 max-w-md [perspective:1100px] [perspective-origin:50%_0%]"
      aria-hidden
    >
      {/* Ground shadow under the deck */}
      <div
        className="pointer-events-none absolute -bottom-1 left-1/2 h-4 w-[88%] rounded-[100%] bg-[#1a1a2e]/12 blur-md"
        style={{
          opacity: 0.35 + mouthOpen * 0.25,
          transform: `translateX(-50%) scaleX(${1 + mouthOpen * 0.08})`,
        }}
      />

      <div
        className="relative mx-auto flex h-[132px] w-full flex-col items-center justify-end [transform-style:preserve-3d]"
        style={{
          transform: "rotateX(18deg)",
          transformOrigin: "center bottom",
        }}
      >
        {/* Stacked card backs inside the box (depth) */}
        <div className="absolute bottom-[46px] left-1/2 flex h-16 w-[88%] -translate-x-1/2 items-end justify-center [transform-style:preserve-3d]">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="absolute left-1/2 h-3 w-[94%] -translate-x-1/2 rounded-sm border border-black/[0.06] shadow-sm"
              style={{
                bottom: i * 5,
                background: `linear-gradient(180deg, 
                  ${i % 2 === 0 ? "#f8f6f3" : "#ebe8e4"} 0%, 
                  ${i % 2 === 0 ? "#e8e4de" : "#ddd9d3"} 100%)`,
                transform: `translateZ(${-i * 1.2}px) scale(${1 - i * 0.012})`,
                opacity: 1 - i * 0.07,
                boxShadow:
                  i === 0
                    ? "0 2px 6px rgba(26,26,46,0.12), inset 0 1px 0 rgba(255,255,255,0.7)"
                    : "0 1px 2px rgba(26,26,46,0.06)",
              }}
            />
          ))}
        </div>

        {/* Inner cavity (dark slot) */}
        <div
          className="pointer-events-none absolute bottom-[40px] left-1/2 h-10 w-[78%] -translate-x-1/2 rounded-b-md bg-gradient-to-b from-[#2a2838] to-[#1a1a24] shadow-[inset_0_4px_12px_rgba(0,0,0,0.45)]"
          style={{
            opacity: 0.85 + mouthOpen * 0.15,
          }}
        />

        {/* Upper jaw — hinges from bottom edge of opening */}
        <div
          className="absolute bottom-[calc(40px+2.25rem)] left-[6%] right-[6%] h-11 origin-bottom rounded-t-lg border border-[#c4b8a8]/60 bg-gradient-to-b from-[#faf7f2] via-[#ebe4dc] to-[#d4cbc0] shadow-[0_6px_16px_rgba(26,26,46,0.18),inset_0_1px_0_rgba(255,255,255,0.85)]"
          style={{
            transform: `rotateX(${-8 - mouthOpen * 52}deg)`,
            transformOrigin: "bottom center",
            transition,
            boxShadow:
              mouthOpen > 0.15
                ? `0 ${8 + mouthOpen * 8}px ${20 + mouthOpen * 12}px rgba(26,26,46,${0.12 + mouthOpen * 0.1})`
                : undefined,
          }}
        >
          <div className="absolute inset-x-3 top-1.5 h-0.5 rounded-full bg-[#1a1a2e]/8" />
        </div>

        {/* Lower jaw / ramp — hinges from top of front face */}
        <div
          className="absolute bottom-0 left-[4%] right-[4%] h-14 origin-top rounded-b-xl border border-[#c4b8a8]/70 border-t-0 bg-gradient-to-b from-[#e8dfd4] via-[#d9cfc4] to-[#c9bdb2] shadow-[0_8px_20px_rgba(26,26,46,0.2),inset_0_-2px_6px_rgba(0,0,0,0.08)]"
          style={{
            transform: `rotateX(${10 + mouthOpen * 42}deg)`,
            transformOrigin: "top center",
            transition,
          }}
        >
          {/* Card-edge grooves */}
          <div className="absolute inset-x-4 top-2 flex flex-col gap-1.5 opacity-70">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-px w-full bg-[#1a1a2e]/10"
                style={{ opacity: 1 - i * 0.2 }}
              />
            ))}
          </div>
          <p className="absolute bottom-2 left-0 right-0 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-[#1a1a2e]/45">
            Deck
          </p>
        </div>

        {/* Front lip highlight (3D rim) */}
        <div
          className="pointer-events-none absolute bottom-[38px] left-[5%] right-[5%] h-1 rounded-full bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-60"
          style={{
            opacity: 0.35 + mouthOpen * 0.35,
          }}
        />
      </div>

      {/* Hint below the 3D view (flat, readable) */}
      <p className="mt-2 text-center text-[11px] text-muted-foreground sm:text-xs">
        Pull the card <span className="font-medium text-primary">down</span> — the
        deck opens to take it in.
      </p>
    </div>
  );
}

export function DeckContainer({
  category,
  nuggets,
  onSwipeToDeck,
  progressPaused,
  onToggleProgress,
}: DeckContainerProps) {
  const rest = nuggets.slice(0, 3);
  const top = rest[0];
  const [dragStyle, setDragStyle] = useState<React.CSSProperties>({});
  const [mouthOpen, setMouthOpen] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const swipeCommittedRef = useRef(false);
  const topRef = useRef(top);
  topRef.current = top;

  const bind = useDrag(
    ({
      movement: [, my],
      active,
      first,
      last,
      cancel,
    }) => {
      const current = topRef.current;
      if (!current) return;

      if (first) {
        swipeCommittedRef.current = false;
        setIsDragging(true);
      }

      if (active) {
        const dy = Math.max(0, my);
        setMouthOpen(Math.min(1, dy / MOUTH_FULL_OPEN_PX));
        setDragStyle({
          transform: `translateY(${dy}px)`,
          transition: "none",
          zIndex: 40,
          touchAction: "none",
        });
      }

      if (last) {
        setIsDragging(false);
        const downward = my > SWIPE_DOWN_THRESHOLD_PX;
        if (
          downward &&
          !swipeCommittedRef.current &&
          onSwipeToDeck
        ) {
          swipeCommittedRef.current = true;
          onSwipeToDeck(current);
          cancel?.();
          setMouthOpen(1);
          window.setTimeout(() => setMouthOpen(0), 220);
        } else {
          setMouthOpen(0);
        }
        setDragStyle({
          transform: undefined,
          transition: "transform 0.22s cubic-bezier(0.33, 1, 0.68, 1)",
          zIndex: undefined,
          touchAction: undefined,
        });
      }
    },
    {
      axis: "y",
      filterTaps: true,
      pointer: { touch: true },
    },
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-serif text-lg text-foreground">{category}</h2>
        {onToggleProgress ? (
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={onToggleProgress}
          >
            {progressPaused ? "Play" : "Pause"}
          </Button>
        ) : null}
      </div>

      <div className="mx-auto w-full max-w-md space-y-1">
        <div
          className="relative min-h-[260px] overflow-visible"
          aria-label="Nugget stack — swipe down to add to deck"
        >
          <div className="relative mx-auto min-h-[240px] max-w-md">
            {rest
              .map((n, i) => ({ n, i }))
              .reverse()
              .map(({ n, i }) => (
                <div
                  key={n.id}
                  className={cn(
                    "absolute inset-x-0 top-0",
                    i === 0 && "touch-none select-none",
                  )}
                  style={i === 0 ? dragStyle : undefined}
                  {...(i === 0 ? bind() : {})}
                >
                  <NuggetCard nugget={n} stackIndex={rest.length - 1 - i} />
                </div>
              ))}
          </div>
        </div>

        <DeckReceptacle mouthOpen={mouthOpen} isDragging={isDragging} />
      </div>
    </section>
  );
}
