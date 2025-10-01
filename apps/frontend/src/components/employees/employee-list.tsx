"use client";

import { useState } from "react";
import { Employee } from "@/lib/schemas/employee.schema";
import { TranslatedDataTable } from "@/components/ui/translated-data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Eye, Edit, Trash, Calculator } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useTypedTranslations } from "@/lib/i18n";

interface EmployeeListProps {
  employees: Employee[];
  onView: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
  onCalculateSalary: (employee: Employee) => void;
  isLoading?: boolean;
}

const statusColors = {
  active: "default",
  on_leave: "secondary",
  terminated: "destructive",
} as const;

export function EmployeeList({
  employees,
  onView,
  onEdit,
  onDelete,
  onCalculateSalary,
  isLoading,
}: EmployeeListProps) {
  const employeesT = useTypedTranslations('employees');
  const commonT = useTypedTranslations('common');

  const roleLabels = {
    admin: employeesT('admin'),
    manager: employeesT('manager'),
    guide: employeesT('guide'),
    driver: employeesT('driver'),
    accountant: employeesT('accountant'),
    sales: employeesT('sales'),
    support: employeesT('support'),
  } as const;
  const columns: ColumnDef<Employee>[] = [
    {
      accessorKey: "fullName",
      header: employeesT('fullName'),
      cell: ({ row }) => {
        const employee = row.original;
        return (
          <div>
            <div className="font-medium">
              {employee.lastName} {employee.firstName}
            </div>
            <div className="text-sm text-muted-foreground">
              {employee.middleName}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "position",
      header: employeesT('position'),
      cell: ({ row }) => {
        const employee = row.original;
        return (
          <div>
            <div>{employee.position}</div>
            <div className="text-sm text-muted-foreground">
              {employee.department}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "role",
      header: employeesT('role'),
      cell: ({ row }) => {
        const role = row.getValue("role") as string;
        return (
          <Badge variant="outline">{roleLabels[role as keyof typeof roleLabels]}</Badge>
        );
      },
    },
    {
      accessorKey: "baseSalary",
      header: employeesT('baseSalary'),
      cell: ({ row }) => {
        const amount = row.getValue("baseSalary") as number;
        const bonus = row.original.bonusPercentage;
        return (
          <div>
            <div className="font-medium">{formatCurrency(amount)}</div>
            {bonus > 0 && (
              <div className="text-sm text-muted-foreground">+{bonus}% {employeesT('bonus')}</div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "phone",
      header: commonT('phone'),
    },
    {
      accessorKey: "email",
      header: commonT('email'),
      cell: ({ row }) => {
        const email = row.getValue("email") as string;
        return <div className="lowercase">{email}</div>;
      },
    },
    {
      accessorKey: "status",
      header: commonT('status'),
      cell: ({ row }) => {
        const status = row.getValue("status") as keyof typeof statusColors;
        const statusLabels = {
          active: commonT('active'),
          on_leave: employeesT('onLeave'),
          terminated: employeesT('terminated'),
        };
        return (
          <Badge variant={statusColors[status]}>{statusLabels[status]}</Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const employee = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">{commonT('actions')}</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{commonT('actions')}</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onView(employee)}>
                <Eye className="mr-2 h-4 w-4" />
                {commonT('view')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(employee)}>
                <Edit className="mr-2 h-4 w-4" />
                {commonT('edit')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCalculateSalary(employee)}>
                <Calculator className="mr-2 h-4 w-4" />
                {employeesT('baseSalary')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(employee)}
                className="text-destructive"
              >
                <Trash className="mr-2 h-4 w-4" />
                {commonT('delete')}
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
      data={employees}
      searchKey="lastName"
      searchPlaceholder={employeesT('searchByLastName')}
      namespace="employees"
    />
  );
}