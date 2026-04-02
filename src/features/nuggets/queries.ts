export const nuggetKeys = {
  all: ["nuggets"] as const,
  feed: (userId: string) => [...nuggetKeys.all, "feed", userId] as const,
  detail: (id: string) => [...nuggetKeys.all, id] as const,
  search: (q: string, tags: string[]) =>
    [...nuggetKeys.all, "search", q, tags.join(",")] as const,
};
