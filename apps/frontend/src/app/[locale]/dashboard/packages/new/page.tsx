import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PackageBuilderWizard } from "@/components/packages/package-builder-wizard";

export default function NewPackagePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/packages">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Create New Package
          </h1>
          <p className="text-muted-foreground">
            Build a comprehensive tour package step by step
          </p>
        </div>
      </div>

      <PackageBuilderWizard />
    </div>
  );
}