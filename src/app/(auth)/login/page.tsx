import Link from "next/link";
import { Suspense } from "react";

import { LoginForm } from "@/features/auth/components/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function LoginFormFallback() {
  return (
    <div className="h-40 animate-pulse rounded-xl bg-muted" aria-hidden />
  );
}

export default function LoginPage() {
  return (
    <Card className="border-border/80 shadow-lg">
      <CardHeader className="text-center space-y-1">
        <CardTitle className="font-serif text-2xl tracking-tight">
          Welcome back
        </CardTitle>
        <CardDescription>
          Sign in to continue learning on QuiLearn.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Suspense fallback={<LoginFormFallback />}>
          <LoginForm />
        </Suspense>
        <div className="flex flex-col gap-2 text-center text-sm text-muted-foreground">
          <Link
            href="/signup"
            className="text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
          <Link
            href="/reset-password"
            className="underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
