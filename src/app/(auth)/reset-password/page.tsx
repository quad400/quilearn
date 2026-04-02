import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <Card className="border-border/80 shadow-lg">
      <CardHeader className="text-center space-y-1">
        <CardTitle className="font-serif text-2xl tracking-tight">
          Reset password
        </CardTitle>
        <CardDescription>
          We&apos;ll email you a link, or set a new password if you arrived from
          that link.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResetPasswordForm />
      </CardContent>
    </Card>
  );
}
