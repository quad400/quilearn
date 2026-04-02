"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, GitFork } from "lucide-react";
import { useForm } from "react-hook-form";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NuggetCard } from "@/features/nuggets/components/nugget-card";
import { usePublicSearch } from "@/features/public-search/hooks/use-public-search";
import {
  tagFilterSchema,
  type TagFilterFormValues,
} from "@/features/public-search/schemas/public-search.schema";

export function PublicSearch() {
  const {
    q,
    setQ,
    tags,
    addTag,
    removeTag,
    canSearch,
    data: results,
    isPending,
    isError,
    error,
    isSuccess,
    fork,
    isForking,
  } = usePublicSearch();

  const tagForm = useForm<TagFilterFormValues>({
    resolver: zodResolver(tagFilterSchema),
    defaultValues: { tag: "" },
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Input
          placeholder="Search title, body, or tags…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search"
        />
        <Form {...tagForm}>
          <form
            className="flex gap-2"
            onSubmit={tagForm.handleSubmit((values) => {
              addTag(values.tag);
              tagForm.reset({ tag: "" });
            })}
          >
            <FormField
              control={tagForm.control}
              name="tag"
              render={({ field }) => (
                <FormItem className="flex-1 space-y-0">
                  <FormControl>
                    <Input placeholder="Add tag filter" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" variant="secondary">
              Add tag
            </Button>
          </form>
        </Form>
        {tags.length ? (
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <Badge
                key={t}
                variant="secondary"
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onClick={() => removeTag(t)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    removeTag(t);
                  }
                }}
              >
                {t} ×
              </Badge>
            ))}
          </div>
        ) : null}
      </div>

      {!canSearch ? (
        <p className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
          Type at least <span className="font-medium text-foreground">2 characters</span>{" "}
          in the search box, or add a{" "}
          <span className="font-medium text-foreground">tag filter</span>, to discover
          public nuggets.
        </p>
      ) : isPending ? (
        <div className="flex justify-center py-12">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Search failed"}
        </p>
      ) : (
        <ul className="space-y-6">
          {(results ?? []).map((n) => (
            <li key={n.id} className="space-y-2">
              <NuggetCard
                nugget={n}
                variant="compact"
                footer={
                  n.allow_fork ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isForking}
                      onClick={() => fork(n)}
                    >
                      <GitFork className="size-4" />
                      Fork
                    </Button>
                  ) : null
                }
              />
            </li>
          ))}
        </ul>
      )}
      {isSuccess &&
      canSearch &&
      (results ?? []).length === 0 &&
      !isPending ? (
        <p className="text-sm text-muted-foreground">No matching nuggets.</p>
      ) : null}
    </div>
  );
}
