"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  Users,
  Calendar,
  MapPin,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import type { Tour, TourStatus } from "@/lib/schemas/tour.schema";
import { deleteTour } from "@/app/actions/tours.actions";

const statusColors: Record<TourStatus, string> = {
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  in_progress:
    "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  completed: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

interface ToursTableProps {
  data: Tour[];
  onTourDeleted?: () => void;
}

export function ToursTable({ data, onTourDeleted }: ToursTableProps) {
  const t = useTranslations();
  const router = useRouter();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`${t("toursComponents.toursTable.deleteConfirm")} "${name}"?`)) {
      return;
    }

    const result = await deleteTour(id);

    if (result.success) {
      toast.success(t("toursComponents.toursTable.tourDeletedSuccess"));
      onTourDeleted?.();
    } else {
      toast.error(result.error || t("toursComponents.toursTable.failedToDeleteTour"));
    }
  };

  const columns: ColumnDef<Tour>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label={t("toursComponents.toursTable.selectAll")}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label={t("toursComponents.toursTable.selectRow")}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            {t("toursComponents.toursTable.tourName")}
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const name = row.getValue("name") as string;
        const type = row.original.type;
        return (
          <div>
            <div className="font-medium">{name}</div>
            <div className="text-xs text-muted-foreground capitalize">
              {type.replace("_", " ")}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "date",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            {t("toursComponents.toursTable.dateTime")}
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const date = row.getValue("date") as Date;
        const startTime = row.original.startTime;
        const endTime = row.original.endTime;
        return (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-3 w-3 text-muted-foreground" />
              <span>{format(new Date(date), "MMM dd, yyyy")}</span>
            </div>
            <div className="text-xs text-muted-foreground">
              {startTime} - {endTime}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "meetingPoint",
      header: t("toursComponents.toursTable.meetingPoint"),
      cell: ({ row }) => {
        const meetingPoint = row.getValue("meetingPoint") as string;
        return (
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-3 w-3 text-muted-foreground" />
            <span className="max-w-[200px] truncate">{meetingPoint}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: t("toursComponents.toursTable.status"),
      cell: ({ row }) => {
        const status = row.getValue("status") as TourStatus;
        return (
          <Badge variant="outline" className={statusColors[status]}>
            {t(`toursComponents.toursTable.${status}`)}
          </Badge>
        );
      },
    },
    {
      accessorKey: "participants",
      header: t("toursComponents.toursTable.participants"),
      cell: ({ row }) => {
        const participants = row.original.participants;
        const maxParticipants = row.original.maxParticipants;
        return (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>
              {participants.length} / {maxParticipants}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "pricePerPerson",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            {t("toursComponents.toursTable.price")}
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const price = row.getValue("pricePerPerson") as number;
        const formatted = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(price);
        return <div className="text-right font-medium">{formatted}</div>;
      },
    },
    {
      accessorKey: "languages",
      header: t("toursComponents.toursTable.languages"),
      cell: ({ row }) => {
        const languages = row.getValue("languages") as string[];
        return (
          <div className="flex flex-wrap gap-1">
            {languages.slice(0, 2).map((lang) => (
              <Badge key={lang} variant="outline" className="text-xs">
                {lang.toUpperCase()}
              </Badge>
            ))}
            {languages.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{languages.length - 2}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const tour = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">{t("toursComponents.toursTable.openMenu")}</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t("toursComponents.toursTable.actions")}</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => router.push(`/dashboard/tours/${tour.id}`)}
              >
                <Eye className="mr-2 h-4 w-4" />
                {t("toursComponents.toursTable.viewDetails")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`/dashboard/tours/${tour.id}/edit`)}
              >
                <Pencil className="mr-2 h-4 w-4" />
                {t("toursComponents.toursTable.edit")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600"
                onClick={() => handleDelete(tour.id, tour.name)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {t("toursComponents.toursTable.delete")}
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
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination,
    },
  });

  return (
    <div className="w-full space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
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
                  {t("toursComponents.toursTable.noToursFound")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between px-2">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} {t("toursComponents.toursTable.of")}{" "}
          {table.getFilteredRowModel().rows.length} {t("toursComponents.toursTable.rowsSelected")}
        </div>
        <div className="flex items-center space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">{t("toursComponents.toursTable.rowsPerPage")}</p>
            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => {
                table.setPageSize(Number(e.target.value));
              }}
              className="h-8 w-[70px] rounded-md border border-input bg-transparent px-2 py-1 text-sm"
            >
              {[10, 20, 30, 40, 50].map((pageSize) => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </select>
          </div>
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            {t("toursComponents.toursTable.page")} {table.getState().pagination.pageIndex + 1} {t("toursComponents.toursTable.of")}{" "}
            {table.getPageCount()}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              {t("toursComponents.toursTable.previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              {t("toursComponents.toursTable.next")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
