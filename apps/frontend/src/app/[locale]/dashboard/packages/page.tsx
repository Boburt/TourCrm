import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PackagesTable } from "@/components/packages/packages-table";

export default function PackagesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tour Packages</h1>
          <p className="text-muted-foreground">
            Manage and create tour packages
          </p>
        </div>
        <Link href="/dashboard/packages/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Package
          </Button>
        </Link>
      </div>

      <PackagesTable />
    </div>
  );
}