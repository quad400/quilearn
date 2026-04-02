import Link from "next/link";

import { Button } from "@/components/ui/button";
import { HomeFeed } from "@/features/feed/components/home-feed";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full">
          <div className="flex items-center justify-between w-full gap-2">

            <h1 className="font-serif text-3xl tracking-tight text-foreground">
              Feed
            </h1>
            <Button asChild>
              <Link href="/home/create">New nugget</Link>
            </Button>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Swipe cards into your decks or browse by category.
          </p>
        </div>
      </div>
      <HomeFeed />
    </div>
  );
}
