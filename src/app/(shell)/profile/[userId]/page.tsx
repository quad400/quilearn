import { notFound } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ userId: string }> };

type ProfilePublic = {
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
};

export default async function PublicProfilePage({ params }: Props) {
  const { userId } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("profiles")
    .select("username, full_name, avatar_url, created_at")
    .eq("id", userId)
    .maybeSingle();

  const profile = data as ProfilePublic | null;

  if (!profile) notFound();

  const display = profile.username ?? profile.full_name ?? "Student";
  const initial = display.slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="size-16">
            {profile.avatar_url ? (
              <AvatarImage src={profile.avatar_url} alt="" />
            ) : null}
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="font-serif text-2xl">{display}</CardTitle>
            <CardDescription>
              Member since{" "}
              {new Date(profile.created_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
              })}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Public nuggets and study activity appear here when shared.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
