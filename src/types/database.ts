import type { NuggetRow } from "@/features/nuggets/types";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type EmptyRel = [];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
        };
        Update: {
          username?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
        };
        Relationships: EmptyRel;
      };
      nuggets: {
        Row: NuggetRow;
        Insert: {
          author_id: string;
          title: string;
          body: string;
          image_url?: string | null;
          course_tag?: string | null;
          topic_tag?: string | null;
          confidence_level?: string | null;
          visibility?: string;
          allow_fork?: boolean;
          forked_from?: string | null;
        };
        Update: Partial<NuggetRow>;
        Relationships: EmptyRel;
      };
      decks: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          category: string | null;
          created_at: string;
        };
        Insert: {
          owner_id: string;
          name: string;
          category?: string | null;
        };
        Update: Partial<{
          name: string;
          category: string | null;
        }>;
        Relationships: EmptyRel;
      };
      deck_nuggets: {
        Row: {
          deck_id: string;
          nugget_id: string;
          added_at: string;
        };
        Insert: {
          deck_id: string;
          nugget_id: string;
        };
        Update: Record<string, never>;
        Relationships: EmptyRel;
      };
      study_buddies: {
        Row: {
          user_id: string;
          buddy_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          buddy_id: string;
        };
        Update: Record<string, never>;
        Relationships: EmptyRel;
      };
      reactions: {
        Row: {
          id: string;
          nugget_id: string;
          user_id: string;
          type: string;
          created_at: string;
        };
        Insert: {
          nugget_id: string;
          user_id: string;
          type: string;
        };
        Update: Partial<{ type: string }>;
        Relationships: EmptyRel;
      };
      study_sessions: {
        Row: {
          id: string;
          host_id: string;
          category_id: string | null;
          nugget_id: string | null;
          status: "active" | "ended";
          started_at: string;
          ended_at: string | null;
        };
        Insert: {
          host_id: string;
          category_id?: string | null;
          nugget_id?: string | null;
          status?: "active" | "ended";
        };
        Update: Partial<{
          status: "active" | "ended";
          ended_at: string | null;
          nugget_id: string | null;
        }>;
        Relationships: EmptyRel;
      };
      session_participants: {
        Row: {
          session_id: string;
          user_id: string;
          joined_at: string;
        };
        Insert: {
          session_id: string;
          user_id: string;
        };
        Update: Record<string, never>;
        Relationships: EmptyRel;
      };
      study_session_progress: {
        Row: {
          session_id: string;
          user_id: string;
          nugget_id: string;
          reviewed_at: string;
        };
        Insert: {
          session_id: string;
          user_id: string;
          nugget_id: string;
          reviewed_at?: string;
        };
        Update: Partial<{ reviewed_at: string }>;
        Relationships: EmptyRel;
      };
      notifications: {
        Row: {
          id: string;
          recipient_id: string;
          type: string;
          payload: Json;
          read: boolean;
          created_at: string;
        };
        Insert: {
          recipient_id: string;
          type: string;
          payload?: Json;
          read?: boolean;
        };
        Update: Partial<{ read: boolean; payload: Json }>;
        Relationships: EmptyRel;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
