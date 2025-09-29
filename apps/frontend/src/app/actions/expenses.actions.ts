"use server";

import { revalidatePath } from "next/cache";
import { mockExpenses } from "@/lib/mock-data";
import {
  ExpenseSchema,
  CreateExpenseSchema,
  UpdateExpenseSchema,
  type Expense,
  type CreateExpense,
  type UpdateExpense,
  type ExpenseCategory,
  type ExpenseStatus,
} from "@/lib/schemas/expense.schema";

const expenses: Expense[] = [...mockExpenses];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getExpenses() {
  await delay(300);
  return { success: true, data: expenses };
}

export async function getExpenseById(id: string) {
  await delay(200);
  const expense = expenses.find((e) => e.id === id);

  if (!expense) {
    return { success: false, error: "Expense not found" };
  }

  return { success: true, data: expense };
}

export async function createExpense(data: CreateExpense) {
  await delay(500);

  try {
    const validated = CreateExpenseSchema.parse(data);
    const newExpense: Expense = {
      ...validated,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    expenses.push(newExpense);
    expenses.sort((a, b) => b.date.getTime() - a.date.getTime());
    revalidatePath("/expenses");
    revalidatePath("/finance");

    return { success: true, data: newExpense };
  } catch (error) {
    return { success: false, error: "Invalid expense data" };
  }
}

export async function updateExpense(data: UpdateExpense) {
  await delay(400);

  try {
    const validated = UpdateExpenseSchema.parse(data);
    const index = expenses.findIndex((e) => e.id === validated.id);

    if (index === -1) {
      return { success: false, error: "Expense not found" };
    }

    expenses[index] = {
      ...expenses[index],
      ...validated,
      updatedAt: new Date(),
    };

    expenses.sort((a, b) => b.date.getTime() - a.date.getTime());
    revalidatePath("/expenses");
    revalidatePath(`/expenses/${validated.id}`);
    revalidatePath("/finance");

    return { success: true, data: expenses[index] };
  } catch (error) {
    return { success: false, error: "Invalid expense data" };
  }
}

export async function deleteExpense(id: string) {
  await delay(300);

  const index = expenses.findIndex((e) => e.id === id);

  if (index === -1) {
    return { success: false, error: "Expense not found" };
  }

  expenses.splice(index, 1);
  revalidatePath("/expenses");
  revalidatePath("/finance");

  return { success: true };
}

export async function getExpensesByCategory(category: ExpenseCategory) {
  await delay(250);
  const filtered = expenses.filter((e) => e.category === category);
  return { success: true, data: filtered };
}

export async function getExpensesByStatus(status: ExpenseStatus) {
  await delay(200);
  const filtered = expenses.filter((e) => e.status === status);
  return { success: true, data: filtered };
}

export async function getExpensesByDateRange(startDate: Date, endDate: Date) {
  await delay(250);
  const filtered = expenses.filter((e) => {
    const expenseDate = new Date(e.date);
    return expenseDate >= startDate && expenseDate <= endDate;
  });
  return { success: true, data: filtered };
}

export async function approveExpense(id: string, approvedBy: string) {
  await delay(300);

  const index = expenses.findIndex((e) => e.id === id);

  if (index === -1) {
    return { success: false, error: "Expense not found" };
  }

  expenses[index] = {
    ...expenses[index],
    status: "approved",
    approvedBy,
    approvedAt: new Date(),
    updatedAt: new Date(),
  };

  revalidatePath("/expenses");
  revalidatePath(`/expenses/${id}`);
  revalidatePath("/finance");

  return { success: true, data: expenses[index] };
}

export async function rejectExpense(id: string) {
  await delay(300);

  const index = expenses.findIndex((e) => e.id === id);

  if (index === -1) {
    return { success: false, error: "Expense not found" };
  }

  expenses[index] = {
    ...expenses[index],
    status: "rejected",
    updatedAt: new Date(),
  };

  revalidatePath("/expenses");
  revalidatePath(`/expenses/${id}`);
  revalidatePath("/finance");

  return { success: true, data: expenses[index] };
}

export async function markExpensePaid(id: string, paidBy: string) {
  await delay(300);

  const index = expenses.findIndex((e) => e.id === id);

  if (index === -1) {
    return { success: false, error: "Expense not found" };
  }

  if (expenses[index].status !== "approved") {
    return {
      success: false,
      error: "Expense must be approved before marking as paid",
    };
  }

  expenses[index] = {
    ...expenses[index],
    status: "paid",
    paidBy,
    paidAt: new Date(),
    updatedAt: new Date(),
  };

  revalidatePath("/expenses");
  revalidatePath(`/expenses/${id}`);
  revalidatePath("/finance");

  return { success: true, data: expenses[index] };
}
