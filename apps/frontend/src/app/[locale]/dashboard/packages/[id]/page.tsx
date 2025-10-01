import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPackageById } from "@/app/actions";
import { PackageDetails } from "@/components/packages/package-details";

interface PackagePageProps {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

export default async function PackagePage({ params }: PackagePageProps) {
  const { id } = await params;
  const result = await getPackageById(id);

  if (!result.success || !result.data) {
    notFound();
  }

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
            {result.data.name}
          </h1>
          <p className="text-muted-foreground">Package details and overview</p>
        </div>
      </div>

      <PackageDetails pkg={result.data} />
    </div>
  );
}