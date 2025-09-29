"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  ColumnFiltersState,
} from "@tanstack/react-table";
import {
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Archive,
  CheckCircle2,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { TourPackage, PackageStatus } from "@/lib/schemas/package.schema";
import {
  getPackages,
  deletePackage,
  archivePackage,
  publishPackage,
} from "@/app/actions";
import { usePackagesStore } from "@/lib/stores";
import { useTypedTranslations } from "@/lib/i18n";

const statusColors: Record<PackageStatus, string> = {
  draft: "bg-gray-500",
  published: "bg-blue-500",
  archived: "bg-orange-500",
  sold: "bg-green-500",
};


export function PackagesTable() {
  const router = useRouter();
  const { packages, setPackages, getFilteredPackages, setSearchQuery, setSelectedStatus, selectedStatus } =
    usePackagesStore();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [isLoading, setIsLoading] = useState(true);
  const packagesT = useTypedTranslations('packages');
  const commonT = useTypedTranslations('common');

  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    setIsLoading(true);
    const result = await getPackages();
    if (result.success && result.data) {
      setPackages(result.data);
    }
    setIsLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(packagesT('deleteConfirmation'))) return;

    const result = await deletePackage(id);
    if (result.success) {
      toast.success(packagesT('packageDeleted'));
      loadPackages();
    } else {
      toast.error(result.error || packagesT('failedToDeletePackage'));
    }
  };

  const handleArchive = async (id: string) => {
    const result = await archivePackage(id);
    if (result.success) {
      toast.success(packagesT('packageArchived'));
      loadPackages();
    } else {
      toast.error(result.error || packagesT('failedToArchivePackage'));
    }
  };

  const handlePublish = async (id: string) => {
    const result = await publishPackage(id);
    if (result.success) {
      toast.success(packagesT('packagePublished'));
      loadPackages();
    } else {
      toast.error(result.error || packagesT('failedToPublishPackage'));
    }
  };

  const statusLabels: Record<PackageStatus, string> = {
    draft: packagesT('draft'),
    published: packagesT('published'),
    archived: packagesT('archived'),
    sold: packagesT('sold'),
  };

  const columns: ColumnDef<TourPackage>[] = [
    {
      accessorKey: "name",
      header: packagesT('packageName'),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: "destination",
      header: packagesT('destination'),
    },
    {
      accessorKey: "duration",
      header: packagesT('duration'),
      cell: ({ row }) => `${row.original.duration} ${packagesT('days')}`,
    },
    {
      accessorKey: "startDate",
      header: packagesT('startDate'),
      cell: ({ row }) => new Date(row.original.startDate).toLocaleDateString(),
    },
    {
      accessorKey: "pricing",
      header: packagesT('price'),
      cell: ({ row }) => `$${row.original.pricing.finalPrice.toFixed(2)}`,
    },
    {
      accessorKey: "status",
      header: packagesT('status'),
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge className={statusColors[status]}>{statusLabels[status]}</Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const pkg = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">{packagesT('openMenu')}</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{packagesT('actions')}</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => router.push(`/dashboard/packages/${pkg.id}`)}
              >
                <Eye className="mr-2 h-4 w-4" />
                {packagesT('viewDetails')}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`/dashboard/packages/${pkg.id}/edit`)}
              >
                <Edit className="mr-2 h-4 w-4" />
                {packagesT('edit')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {pkg.status === "draft" && (
                <DropdownMenuItem onClick={() => handlePublish(pkg.id)}>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  {packagesT('publish')}
                </DropdownMenuItem>
              )}
              {pkg.status !== "archived" && (
                <DropdownMenuItem onClick={() => handleArchive(pkg.id)}>
                  <Archive className="mr-2 h-4 w-4" />
                  {packagesT('archive')}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDelete(pkg.id)}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {packagesT('delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const filteredData = getFilteredPackages();

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
    },
  });

  if (isLoading) {
    return <div className="text-center py-8">{packagesT('loading')}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Input
          placeholder={packagesT('searchPackages')}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
        <Select
          value={selectedStatus}
          onValueChange={(value) =>
            setSelectedStatus(value as PackageStatus | "all")
          }
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={packagesT('filterByStatus')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{packagesT('allStatuses')}</SelectItem>
            <SelectItem value="draft">{packagesT('draft')}</SelectItem>
            <SelectItem value="published">{packagesT('published')}</SelectItem>
            <SelectItem value="archived">{packagesT('archived')}</SelectItem>
            <SelectItem value="sold">{packagesT('sold')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  {packagesT('noPackagesFound')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          {packagesT('previous')}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          {packagesT('next')}
        </Button>
      </div>
    </div>
  );
}