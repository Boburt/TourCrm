"use client";

import { useState } from "react";
import { Payroll } from "@/lib/schemas/payroll.schema";
import { TranslatedDataTable } from "@/components/ui/translated-data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ColumnDef } from "@tanstack/react-table";
import {
  MoreHorizontal,
  Eye,
  Edit,
  Trash,
  CheckCircle,
  DollarSign,
  XCircle,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useTypedTranslations } from "@/lib/i18n";

interface PayrollListProps {
  payrolls: Payroll[];
  onView: (payroll: Payroll) => void;
  onEdit: (payroll: Payroll) => void;
  onDelete: (payroll: Payroll) => void;
  onApprove: (payroll: Payroll) => void;
  onPay: (payroll: Payroll) => void;
  onCancel: (payroll: Payroll) => void;
  onSelectionChange?: (selectedIds: string[]) => void;
  isLoading?: boolean;
  enableSelection?: boolean;
}

const statusColors = {
  draft: "secondary",
  approved: "default",
  paid: "default",
  cancelled: "destructive",
} as const;

export function PayrollList({
  payrolls,
  onView,
  onEdit,
  onDelete,
  onApprove,
  onPay,
  onCancel,
  onSelectionChange,
  isLoading,
  enableSelection = false,
}: PayrollListProps) {
  const payrollsT = useTypedTranslations('payrolls');
  const commonT = useTypedTranslations('common');

  const statusLabels = {
    draft: payrollsT('draft'),
    approved: payrollsT('approved'),
    paid: payrollsT('paid'),
    cancelled: payrollsT('cancelled'),
  };

  const typeLabels = {
    salary: payrollsT('salary'),
    bonus: payrollsT('bonus'),
    advance: payrollsT('advance'),
    vacation: payrollsT('vacation'),
    sick_leave: payrollsT('sickLeave'),
    other: payrollsT('other'),
  };

  const monthNames = [
    payrollsT('january'),
    payrollsT('february'),
    payrollsT('march'),
    payrollsT('april'),
    payrollsT('may'),
    payrollsT('june'),
    payrollsT('july'),
    payrollsT('august'),
    payrollsT('september'),
    payrollsT('october'),
    payrollsT('november'),
    payrollsT('december'),
  ];
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const handleSelectionChange = (rowId: string, checked: boolean) => {
    const newSelection = checked
      ? [...selectedRows, rowId]
      : selectedRows.filter((id) => id !== rowId);
    setSelectedRows(newSelection);
    onSelectionChange?.(newSelection);
  };

  const columns: ColumnDef<Payroll>[] = [
    ...(enableSelection
      ? [
          {
            id: "select",
            header: ({ table }: any) => (
              <Checkbox
                checked={table.getIsAllPageRowsSelected()}
                onCheckedChange={(value) => {
                  table.toggleAllPageRowsSelected(!!value);
                  const allIds = table
                    .getRowModel()
                    .rows.map((row: any) => row.original.id);
                  setSelectedRows(value ? allIds : []);
                  onSelectionChange?.(value ? allIds : []);
                }}
                aria-label="Select all"
              />
            ),
            cell: ({ row }: any) => (
              <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => {
                  row.toggleSelected(!!value);
                  handleSelectionChange(row.original.id, !!value);
                }}
                aria-label="Select row"
              />
            ),
            enableSorting: false,
            enableHiding: false,
          } as ColumnDef<Payroll>,
        ]
      : []),
    {
      accessorKey: "employeeName",
      header: payrollsT('employeeName'),
      cell: ({ row }) => {
        return (
          <div>
            <div className="font-medium">{row.getValue("employeeName")}</div>
            <div className="text-sm text-muted-foreground">
              ID: {row.original.employeeId}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "period",
      header: payrollsT('period'),
      cell: ({ row }) => {
        const period = row.original.period;
        return `${monthNames[period.month - 1]} ${period.year}`;
      },
    },
    {
      accessorKey: "type",
      header: payrollsT('type'),
      cell: ({ row }) => {
        const type = row.getValue("type") as keyof typeof typeLabels;
        return <Badge variant="outline">{typeLabels[type]}</Badge>;
      },
    },
    {
      accessorKey: "totalAccrued",
      header: payrollsT('accrued'),
      cell: ({ row }) => {
        const amount = row.getValue("totalAccrued") as number;
        return formatCurrency(amount);
      },
    },
    {
      accessorKey: "totalDeductions",
      header: payrollsT('deductions'),
      cell: ({ row }) => {
        const amount = row.getValue("totalDeductions") as number;
        return (
          <span className="text-destructive">{formatCurrency(amount)}</span>
        );
      },
    },
    {
      accessorKey: "netPay",
      header: payrollsT('toPay'),
      cell: ({ row }) => {
        const amount = row.getValue("netPay") as number;
        return (
          <div className="font-medium text-green-600">
            {formatCurrency(amount)}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: commonT('status'),
      cell: ({ row }) => {
        const status = row.getValue("status") as keyof typeof statusColors;
        return (
          <Badge variant={statusColors[status]}>{statusLabels[status]}</Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const payroll = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Открыть меню</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Действия</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onView(payroll)}>
                <Eye className="mr-2 h-4 w-4" />
                Просмотр
              </DropdownMenuItem>
              {payroll.status === "draft" && (
                <>
                  <DropdownMenuItem onClick={() => onEdit(payroll)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Редактировать
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onApprove(payroll)}>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Утвердить
                  </DropdownMenuItem>
                </>
              )}
              {payroll.status === "approved" && (
                <DropdownMenuItem onClick={() => onPay(payroll)}>
                  <DollarSign className="mr-2 h-4 w-4" />
                  Оплатить
                </DropdownMenuItem>
              )}
              {(payroll.status === "draft" || payroll.status === "approved") && (
                <DropdownMenuItem onClick={() => onCancel(payroll)}>
                  <XCircle className="mr-2 h-4 w-4" />
                  Отменить
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(payroll)}
                className="text-destructive"
              >
                <Trash className="mr-2 h-4 w-4" />
                Удалить
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <TranslatedDataTable
      columns={columns}
      data={payrolls}
      searchKey="employeeName"
      searchPlaceholder={payrollsT('searchByEmployee')}
      namespace="payrolls"
    />
  );
}