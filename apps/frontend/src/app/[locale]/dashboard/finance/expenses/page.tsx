"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ExpensesTable } from "@/components/expenses/expenses-table";
import { ExpenseFormDialog } from "@/components/expenses/expense-form-dialog";
import { ExpenseFilters } from "@/components/expenses/expense-filters";
import { useExpensesStore } from "@/lib/stores/expenses.store";
import { getExpenses } from "@/app/actions/expenses.actions";
import type { Expense } from "@/lib/schemas/expense.schema";

export default function ExpensesPage() {
  const {
    expenses,
    setExpenses,
    getFilteredExpenses,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    dateRange,
    setDateRange,
    addExpense,
    updateExpense: updateExpenseInStore,
    deleteExpense: deleteExpenseFromStore,
  } = useExpensesStore();

  const [isLoading, setIsLoading] = React.useState(true);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [selectedExpense, setSelectedExpense] = React.useState<Expense | null>(
    null
  );

  const loadExpenses = React.useCallback(async () => {
    setIsLoading(true);
    const result = await getExpenses();

    if (result.success) {
      setExpenses(result.data);
    }

    setIsLoading(false);
  }, [setExpenses]);

  React.useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const handleOpenDialog = (expense?: Expense) => {
    setSelectedExpense(expense || null);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setSelectedExpense(null);
    setIsDialogOpen(false);
  };

  const handleSuccess = () => {
    loadExpenses();
  };

  const filteredExpenses = getFilteredExpenses();

  const totalAmount = filteredExpenses
    .filter((e) => e.status === "paid")
    .reduce((sum, e) => sum + e.amount, 0);

  const pendingAmount = filteredExpenses
    .filter((e) => e.status === "pending")
    .reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Expenses</h1>
          <p className="text-muted-foreground">
            Manage and track your business expenses
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          Add Expense
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "UZS",
              }).format(totalAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredExpenses.filter((e) => e.status === "paid").length}{" "}
              expenses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "UZS",
              }).format(pendingAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredExpenses.filter((e) => e.status === "pending").length}{" "}
              expenses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredExpenses.length}</div>
            <p className="text-xs text-muted-foreground">
              All tracked expenses
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expenses List</CardTitle>
          <CardDescription>
            View and manage all your business expenses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <ExpenseFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
            />
            <ExpensesTable
              data={filteredExpenses}
              onExpenseUpdated={handleSuccess}
              onExpenseDeleted={handleSuccess}
              onEdit={handleOpenDialog}
            />
          </div>
        </CardContent>
      </Card>

      <ExpenseFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        expense={selectedExpense}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
