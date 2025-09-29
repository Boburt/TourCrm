"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { MoreHorizontal, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Attraction } from "@/lib/schemas/tour.schema";

const categoryColors: Record<string, string> = {
  historical: "bg-amber-500",
  museum: "bg-purple-500",
  nature: "bg-green-500",
  religious: "bg-blue-500",
  entertainment: "bg-pink-500",
  shopping: "bg-orange-500",
  restaurant: "bg-red-500",
  monument: "bg-gray-500",
  park: "bg-emerald-500",
  other: "bg-slate-500",
};

interface AttractionsTableProps {
  data: Attraction[];
  onView: (attraction: Attraction) => void;
  onEdit: (attraction: Attraction) => void;
  onDelete: (id: string) => void;
}

export function AttractionsTable({
  data,
  onView,
  onEdit,
  onDelete,
}: AttractionsTableProps) {
  const t = useTranslations();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const columns: ColumnDef<Attraction>[] = [
    {
      accessorKey: "name",
      header: t("toursComponents.attractionsTable.name"),
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "category",
      header: t("toursComponents.attractionsTable.category"),
      cell: ({ row }) => {
        const category = row.getValue("category") as string;
        return (
          <Badge
            variant="secondary"
            className={`${categoryColors[category]} text-white`}
          >
            {category}
          </Badge>
        );
      },
    },
    {
      accessorKey: "entryFee",
      header: t("toursComponents.attractionsTable.entryFee"),
      cell: ({ row }) => {
        const fee = row.getValue("entryFee") as number;
        return <div>${fee.toFixed(2)}</div>;
      },
    },
    {
      accessorKey: "rating",
      header: t("toursComponents.attractionsTable.rating"),
      cell: ({ row }) => {
        const rating = row.getValue("rating") as number;
        return (
          <div className="flex items-center">
            <span className="text-yellow-500 mr-1">★</span>
            {rating.toFixed(1)}
          </div>
        );
      },
    },
    {
      accessorKey: "visitDuration",
      header: t("toursComponents.attractionsTable.duration"),
      cell: ({ row }) => {
        const duration = row.getValue("visitDuration") as number | undefined;
        return duration ? <div>{duration} {t("toursComponents.attractionsTable.min")}</div> : <div>-</div>;
      },
    },
    {
      accessorKey: "isActive",
      header: t("toursComponents.attractionsTable.status"),
      cell: ({ row }) => {
        const isActive = row.getValue("isActive") as boolean;
        return (
          <Badge variant={isActive ? "default" : "secondary"}>
            {isActive ? t("toursComponents.attractionsTable.active") : t("toursComponents.attractionsTable.inactive")}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const attraction = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">{t("toursComponents.attractionsTable.openMenu")}</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t("toursComponents.attractionsTable.actions")}</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onView(attraction)}>
                {t("toursComponents.attractionsTable.viewDetails")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(attraction)}>
                {t("toursComponents.attractionsTable.editAttraction")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(attraction.id)}
                className="text-destructive"
              >
                {t("toursComponents.attractionsTable.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("toursComponents.attractionsTable.searchAttractions")}
            value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            className="pl-8"
          />
        </div>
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
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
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
                  {t("toursComponents.attractionsTable.noAttractionsFound")}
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
          {t("toursComponents.attractionsTable.previous")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          {t("toursComponents.attractionsTable.next")}
        </Button>
      </div>
    </div>
  );
}
