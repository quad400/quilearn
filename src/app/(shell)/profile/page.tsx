"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useNotifications } from "@/features/notifications/hooks/use-notifications";
import { ProfileSettingsForm } from "@/features/profile/components/profile-settings-form";
import { useSignOut } from "@/features/profile/hooks/use-profile";

export default function ProfilePage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { data: notifications, unread, markRead } = useNotifications();
  const signOut = useSignOut();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Account, appearance, and notifications.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-lg">Notifications</CardTitle>
          <CardDescription>
            {unread > 0 ? `${unread} unread` : "You’re caught up"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {(notifications ?? []).slice(0, 8).map((n) => (
            <div
              key={n.id}
              className="flex items-start justify-between gap-2 rounded-lg border border-border p-3 text-sm"
            >
              <div>
                <p className="font-medium">{n.type}</p>
                <p className="text-muted-foreground text-xs">
                  {new Date(n.created_at).toLocaleString()}
                </p>
              </div>
              {!n.read ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => markRead(n.id)}
                >
                  Mark read
                </Button>
              ) : null}
            </div>
          ))}
          {!notifications?.length ? (
            <p className="text-sm text-muted-foreground">No notifications.</p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-lg">Profile</CardTitle>
          <CardDescription>Visible on your public profile.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileSettingsForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-lg">Appearance</CardTitle>
          <CardDescription>Dark mode uses the class strategy.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <span className="text-sm">Dark mode</span>
          {mounted ? (
            <Switch
              checked={theme === "dark"}
              onCheckedChange={(on) => setTheme(on ? "dark" : "light")}
            />
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-lg">Security</CardTitle>
          <CardDescription>Session and password.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" asChild>
            <Link href="/reset-password">Change password</Link>
          </Button>
          <Separator />
          <Button
            variant="destructive"
            type="button"
            disabled={signOut.isPending}
            onClick={() => signOut.mutate()}
          >
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
