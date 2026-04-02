import { createClient } from "@/lib/supabase/client";

export const authService = {
  async signInWithPassword(email: string, password: string) {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  },

  signInWithGoogle(redirectPath: string) {
    const supabase = createClient();
    const origin = window.location.origin;
    return supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(redirectPath)}`,
      },
    });
  },

  async signUp(input: {
    email: string;
    password: string;
    fullName: string;
    username: string;
  }) {
    const supabase = createClient();
    const origin = window.location.origin;
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        data: {
          full_name: input.fullName,
          username: input.username,
        },
      },
    });
    if (error) throw new Error(error.message);
    return data;
  },

  signUpWithGoogle() {
    const supabase = createClient();
    const origin = window.location.origin;
    return supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?next=/home`,
      },
    });
  },

  async sendPasswordResetEmail(email: string) {
    const supabase = createClient();
    const origin = window.location.origin;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/reset-password`,
    });
    if (error) throw new Error(error.message);
  },

  async updatePassword(password: string) {
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  },
};
