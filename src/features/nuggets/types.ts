export type NuggetVisibility = "private" | "buddies" | "public";

export type ConfidenceLevel = "low" | "medium" | "high";

export type NuggetRow = {
  id: string;
  author_id: string;
  title: string;
  body: string;
  image_url: string | null;
  course_tag: string | null;
  topic_tag: string | null;
  confidence_level: ConfidenceLevel | null;
  visibility: NuggetVisibility;
  allow_fork: boolean;
  forked_from: string | null;
  created_at: string;
};

export type ProfileRow = {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type ReactionType =
  | "helpful"
  | "insightful"
  | "clarified"
  | "needs_review";
