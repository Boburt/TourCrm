import { z } from 'zod'

export const FutureCostType = z.enum([
  'rent',
  'salary',
  'utilities',
  'marketing',
  'supplies',
  'insurance',
  'taxes',
  'equipment',
  'other'
])

export const FutureCostStatus = z.enum([
  'pending',
  'scheduled',
  'paid',
  'overdue',
  'cancelled'
])

export const futureCostSchema = z.object({
  id: z.string().uuid(),
  type: FutureCostType,
  category: z.string(),
  description: z.string(),
  amount: z.number().positive(),
  currency: z.string().default('USD'),
  dueDate: z.coerce.date(),
  status: FutureCostStatus,
  recurring: z.boolean().default(false),
  recurringFrequency: z.enum(['monthly', 'quarterly', 'yearly']).optional(),
  notes: z.string().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date()
})

export const createFutureCostSchema = futureCostSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
})

export const updateFutureCostSchema = createFutureCostSchema.partial()

export type FutureCost = z.infer<typeof futureCostSchema>
export type CreateFutureCost = z.infer<typeof createFutureCostSchema>
export type UpdateFutureCost = z.infer<typeof updateFutureCostSchema>
export type FutureCostType = z.infer<typeof FutureCostType>
export type FutureCostStatus = z.infer<typeof FutureCostStatus>

export const cashFlowSchema = z.object({
  month: z.string(),
  income: z.number(),
  expenses: z.number(),
  netFlow: z.number(),
  cumulativeFlow: z.number(),
  forecast: z.boolean().default(false)
})

export type CashFlow = z.infer<typeof cashFlowSchema>

export const financialKPISchema = z.object({
  revenue: z.number(),
  expenses: z.number(),
  profit: z.number(),
  profitMargin: z.number(),
  roi: z.number(),
  liquidity: z.number(),
  burnRate: z.number(),
  runway: z.number(),
  averageRevenuePerCustomer: z.number(),
  customerAcquisitionCost: z.number()
})

export type FinancialKPI = z.infer<typeof financialKPISchema>

export const expenseForecastSchema = z.object({
  month: z.string(),
  actualExpenses: z.number().optional(),
  forecastedExpenses: z.number(),
  confidence: z.number().min(0).max(100),
  breakdown: z.array(z.object({
    category: z.string(),
    amount: z.number(),
    percentage: z.number()
  }))
})

export type ExpenseForecast = z.infer<typeof expenseForecastSchema>