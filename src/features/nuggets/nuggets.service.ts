import type { CreateNuggetFormValues } from "@/features/nuggets/schemas/create-nugget.schema";
import type { NuggetRow } from "@/features/nuggets/types";
import { createClient } from "@/lib/supabase/client";

export const NUGGET_IMAGES_BUCKET = "nugget-images";

export const nuggetsService = {
  async uploadNuggetImage(file: File, userId: string): Promise<string> {
    const supabase = createClient();
    const path = `${userId}/${crypto.randomUUID()}-${file.name.replace(/\s+/g, "_")}`;
    const { error: upErr } = await supabase.storage
      .from(NUGGET_IMAGES_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) throw new Error(upErr.message);
    const { data } = supabase.storage.from(NUGGET_IMAGES_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  },

  async createNugget(
    authorId: string,
    values: CreateNuggetFormValues,
    imageUrl: string | null,
  ): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase.from("nuggets").insert({
      author_id: authorId,
      title: values.title,
      body: values.body,
      image_url: imageUrl,
      course_tag: values.courseTag?.trim() || null,
      topic_tag: values.topicTag?.trim() || null,
      confidence_level: values.confidence,
      visibility: values.visibility,
      allow_fork: values.allowFork,
    });
    if (error) throw new Error(error.message);
  },

  async searchPublicNuggets(params: {
    debouncedQuery: string;
    tags: string[];
    /** Max public rows to scan before applying text/tag filters (PostgREST-safe). */
    scanLimit?: number;
  }): Promise<NuggetRow[]> {
    const supabase = createClient();
    const scanLimit = params.scanLimit ?? 500;
    const q = params.debouncedQuery.trim().toLowerCase();
    const tags = params.tags.map((t) => t.trim()).filter(Boolean);

    const { data, error } = await supabase
      .from("nuggets")
      .select("*")
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(scanLimit);

    if (error) throw new Error(error.message);
    let rows = (data ?? []) as NuggetRow[];

    if (q.length >= 2) {
      rows = rows.filter((n) => {
        const title = n.title.toLowerCase();
        const body = n.body.toLowerCase();
        const course = n.course_tag?.toLowerCase() ?? "";
        const topic = n.topic_tag?.toLowerCase() ?? "";
        return (
          title.includes(q) ||
          body.includes(q) ||
          course.includes(q) ||
          topic.includes(q)
        );
      });
    }

    if (tags.length) {
      rows = rows.filter((n) =>
        tags.every((tag) => {
          const t = tag.toLowerCase();
          const course = n.course_tag?.toLowerCase() ?? "";
          const topic = n.topic_tag?.toLowerCase() ?? "";
          return course.includes(t) || topic.includes(t);
        }),
      );
    }

    return rows;
  },

  async forkNugget(source: NuggetRow, authorId: string): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase.from("nuggets").insert({
      author_id: authorId,
      title: `${source.title} (fork)`,
      body: source.body,
      image_url: source.image_url,
      course_tag: source.course_tag,
      topic_tag: source.topic_tag,
      confidence_level: source.confidence_level,
      visibility: "public",
      allow_fork: source.allow_fork,
      forked_from: source.id,
    });
    if (error) throw new Error(error.message);
  },
};
