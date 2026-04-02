import { PublicSearch } from "@/features/public-search/components/public-search";

export default function PublicPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Discover</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search public nuggets. Fork with attribution when allowed.
        </p>
      </div>
      <PublicSearch />
    </div>
  );
}
