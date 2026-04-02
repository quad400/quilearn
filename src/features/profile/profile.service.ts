import { createClient } from "@/lib/supabase/client";

export type ProfileRow = {
  full_name: string | null;
  username: string | null;
};

export const profileService = {
  async getProfile(userId: string): Promise<ProfileRow | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("full_name, username")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data as ProfileRow | null;
  },

  async upsertProfile(input: {
    userId: string;
    fullName: string;
    username: string;
  }): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase.from("profiles").upsert({
      id: input.userId,
      full_name: input.fullName,
      username: input.username,
    });
    if (error) throw new Error(error.message);
  },

  async signOut(): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  },
};
