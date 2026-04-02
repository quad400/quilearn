import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SignupForm } from "@/features/auth/components/signup-form";

export default function SignupPage() {
  return (
    <Card className="border-border/80 shadow-lg">
      <CardHeader className="text-center space-y-1">
        <CardTitle className="font-serif text-2xl tracking-tight">
          Join QuiLearn
        </CardTitle>
        <CardDescription>
          Create your account to save nuggets and study with peers.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SignupForm />
      </CardContent>
    </Card>
  );
}
