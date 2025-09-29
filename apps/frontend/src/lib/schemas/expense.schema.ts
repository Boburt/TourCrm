import { z } from "zod";

export const ExpenseCategorySchema = z.enum([
  "accommodation",
  "transportation",
  "meals",
  "guides",
  "marketing",
  "office",
  "utilities",
  "salaries",
  "commissions",
  "insurance",
  "taxes",
  "maintenance",
  "supplies",
  "entertainment",
  "professional_services",
  "other",
]);

export const ExpenseStatusSchema = z.enum([
  "pending",
  "approved",
  "rejected",
  "paid",
]);

export const ExpenseSchema = z.object({
  id: z.string().uuid(),
  category: ExpenseCategorySchema,
  amount: z.number().min(0),
  currency: z.string().default("UZS"),
  description: z.string().min(1, "Description is required"),
  vendor: z.string().optional(),
  date: z.date(),
  status: ExpenseStatusSchema.default("pending"),
  paymentMethod: z
    .enum(["cash", "card", "bank_transfer", "online", "other"])
    .default("cash"),
  receiptUrl: z.string().url().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
  approvedBy: z.string().optional(),
  approvedAt: z.date().optional(),
  paidBy: z.string().optional(),
  paidAt: z.date().optional(),
  createdBy: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateExpenseSchema = ExpenseSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const UpdateExpenseSchema = ExpenseSchema.partial().required({
  id: true,
});

export type Expense = z.infer<typeof ExpenseSchema>;
export type ExpenseCategory = z.infer<typeof ExpenseCategorySchema>;
export type ExpenseStatus = z.infer<typeof ExpenseStatusSchema>;
export type CreateExpense = z.infer<typeof CreateExpenseSchema>;
export type UpdateExpense = z.infer<typeof UpdateExpenseSchema>;
