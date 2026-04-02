import Link from "next/link";

import { CreateNuggetForm } from "@/features/nuggets/components/create-nugget-form";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";

export default function CreateNuggetPage() {
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/home">
            <ArrowLeftIcon className="size-4" />
          </Link>
        </Button>
        <h1 className="font-serif text-2xl tracking-tight">New nugget</h1>
      </div>
      <CreateNuggetForm />
    </div>
  );
}
