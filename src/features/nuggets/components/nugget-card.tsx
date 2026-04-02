"use client";

import Image from "next/image";
import { Layers } from "lucide-react";
import { useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { NuggetRow } from "../types";

type Variant = "feed" | "compact" | "session" | "grid";

const stackRotate = [
  "rotate-0 translate-y-0 z-30",
  "rotate-[2deg] translate-y-1.5 z-20",
  "rotate-[4deg] translate-y-3 z-10",
];

export type NuggetCardProps = {
  nugget: NuggetRow;
  stackIndex?: number;
  variant?: Variant;
  className?: string;
  footer?: React.ReactNode;
};

function NuggetImageArea({
  nugget,
  variant,
}: {
  nugget: NuggetRow;
  variant: Variant;
}) {
  const showSlot = Boolean(nugget.image_url) || variant === "grid";
  if (!showSlot) return null;

  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden bg-muted",
        variant === "feed" && "pointer-events-none rounded-lg",
        variant === "grid" && "rounded-none",
      )}
    >
      {nugget.image_url ? (
        <Image
          src={nugget.image_url}
          alt=""
          fill
          className="object-cover"
          sizes="(max-width: 768px) 50vw, 320px"
        />
      ) : (
        <div
          className="flex h-full min-h-[120px] w-full items-center justify-center bg-gradient-to-br from-muted via-muted/80 to-primary/10"
          aria-hidden
        >
          <Layers
            className="size-12 text-muted-foreground/35"
            strokeWidth={1.25}
          />
        </div>
      )}
    </div>
  );
}

export function NuggetCard({
  nugget,
  stackIndex = 0,
  variant = "feed",
  className,
  footer,
}: NuggetCardProps) {
  const stackClass = useMemo(() => {
    if (variant !== "feed") return "";
    const idx = Math.min(stackIndex, stackRotate.length - 1);
    return stackRotate[idx];
  }, [stackIndex, variant]);

  const headerBlock = (
    <CardHeader className={cn("space-y-2", variant === "grid" && "pb-2 pt-3")}>
      <h3
        className={cn(
          "font-serif text-xl leading-snug tracking-tight text-foreground",
          variant === "compact" && "text-lg",
          variant === "grid" && "text-base leading-snug line-clamp-2",
        )}
      >
        {nugget.title}
      </h3>
      <div className="flex flex-wrap gap-2">
        {nugget.course_tag ? (
          <Badge variant="secondary">{nugget.course_tag}</Badge>
        ) : null}
        {nugget.topic_tag ? (
          <Badge variant="outline">{nugget.topic_tag}</Badge>
        ) : null}
        {nugget.confidence_level ? (
          <Badge variant="amber">{nugget.confidence_level}</Badge>
        ) : null}
      </div>
    </CardHeader>
  );

  const bodyBlock = (
    <p
      className={cn(
        "text-sm leading-relaxed text-foreground/90",
        variant === "compact" && "line-clamp-4 text-xs",
        variant === "grid" && "line-clamp-3 text-xs",
      )}
    >
      {nugget.body}
    </p>
  );

  if (variant === "grid") {
    return (
      <Card
        className={cn(
          "flex h-full flex-col overflow-hidden border-border/80 bg-card shadow-md transition-shadow hover:shadow-lg",
          className,
        )}
      >
        <NuggetImageArea nugget={nugget} variant="grid" />
        {headerBlock}
        <CardContent className="flex-1 space-y-0 pb-2 pt-0">
          {bodyBlock}
        </CardContent>
        {footer ? (
          <CardFooter className="mt-auto border-t border-border/60 bg-muted/20 py-2 text-[11px]">
            {footer}
          </CardFooter>
        ) : null}
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "overflow-hidden border-border/80 bg-card shadow-[0_8px_30px_-12px_rgba(26,26,46,0.15)] transition-transform",
        variant === "feed" && stackClass,
        className,
      )}
    >
      {headerBlock}
      <CardContent className={cn("space-y-3", variant === "compact" && "space-y-2")}>
        <NuggetImageArea nugget={nugget} variant={variant} />
        {bodyBlock}
      </CardContent>
      {footer ? (
        <CardFooter className="flex flex-wrap gap-2">{footer}</CardFooter>
      ) : null}
    </Card>
  );
}
