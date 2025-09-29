import { faker } from '@faker-js/faker'
import { v4 as uuidv4 } from 'uuid'
import type { FutureCost, CashFlow, FinancialKPI, ExpenseForecast } from '../schemas/future-cost.schema'
import { addMonths, format, startOfMonth } from 'date-fns'

const futureCostTypes = ['rent', 'salary', 'utilities', 'marketing', 'supplies', 'insurance', 'taxes', 'equipment', 'other'] as const
const futureCostStatuses = ['pending', 'scheduled', 'paid', 'overdue', 'cancelled'] as const
const recurringFrequencies = ['monthly', 'quarterly', 'yearly'] as const

export function generateFutureCost(override?: Partial<FutureCost>): FutureCost {
  const isRecurring = faker.datatype.boolean(0.4)
  const type = faker.helpers.arrayElement(futureCostTypes)

  const categoryMap: Record<typeof futureCostTypes[number], string> = {
    rent: 'Office & Facilities',
    salary: 'Employee Compensation',
    utilities: 'Office & Facilities',
    marketing: 'Marketing & Sales',
    supplies: 'Operations',
    insurance: 'Legal & Insurance',
    taxes: 'Legal & Insurance',
    equipment: 'Equipment & Technology',
    other: 'Miscellaneous'
  }

  return {
    id: uuidv4(),
    type,
    category: categoryMap[type],
    description: faker.commerce.productDescription(),
    amount: faker.number.float({ min: 100, max: 50000, fractionDigits: 2 }),
    currency: 'USD',
    dueDate: faker.date.future({ years: 1 }),
    status: faker.helpers.arrayElement(futureCostStatuses),
    recurring: isRecurring,
    recurringFrequency: isRecurring ? faker.helpers.arrayElement(recurringFrequencies) : undefined,
    notes: faker.datatype.boolean(0.6) ? faker.lorem.sentence() : undefined,
    createdAt: faker.date.past({ years: 1 }),
    updatedAt: faker.date.recent({ days: 30 }),
    ...override
  }
}

export function generateCashFlow(month: Date): CashFlow {
  const income = faker.number.float({ min: 50000, max: 200000, fractionDigits: 2 })
  const expenses = faker.number.float({ min: 30000, max: 150000, fractionDigits: 2 })
  const netFlow = income - expenses

  return {
    month: format(month, 'yyyy-MM'),
    income,
    expenses,
    netFlow,
    cumulativeFlow: netFlow,
    forecast: false
  }
}

export function generateFinancialKPI(): FinancialKPI {
  const revenue = faker.number.float({ min: 100000, max: 1000000, fractionDigits: 2 })
  const expenses = faker.number.float({ min: 50000, max: revenue * 0.8, fractionDigits: 2 })
  const profit = revenue - expenses

  return {
    revenue,
    expenses,
    profit,
    profitMargin: (profit / revenue) * 100,
    roi: faker.number.float({ min: 5, max: 30, fractionDigits: 2 }),
    liquidity: faker.number.float({ min: 1, max: 3, fractionDigits: 2 }),
    burnRate: faker.number.float({ min: 10000, max: 100000, fractionDigits: 2 }),
    runway: faker.number.float({ min: 6, max: 24, fractionDigits: 1 }),
    averageRevenuePerCustomer: faker.number.float({ min: 500, max: 5000, fractionDigits: 2 }),
    customerAcquisitionCost: faker.number.float({ min: 100, max: 1000, fractionDigits: 2 })
  }
}

export function generateExpenseForecast(month: Date, includeActual: boolean = false): ExpenseForecast {
  const categories = [
    'Employee Compensation',
    'Office & Facilities',
    'Marketing & Sales',
    'Operations',
    'Equipment & Technology',
    'Legal & Insurance',
    'Miscellaneous'
  ]

  const totalExpenses = faker.number.float({ min: 30000, max: 150000, fractionDigits: 2 })

  const breakdown = categories.map(category => {
    const percentage = faker.number.float({ min: 5, max: 30, fractionDigits: 1 })
    return {
      category,
      amount: (totalExpenses * percentage) / 100,
      percentage
    }
  })

  const normalizedBreakdown = breakdown.map(item => ({
    ...item,
    percentage: (item.amount / totalExpenses) * 100
  }))

  return {
    month: format(month, 'yyyy-MM'),
    actualExpenses: includeActual ? faker.number.float({ min: 25000, max: 140000, fractionDigits: 2 }) : undefined,
    forecastedExpenses: totalExpenses,
    confidence: faker.number.float({ min: 70, max: 95, fractionDigits: 1 }),
    breakdown: normalizedBreakdown
  }
}

export const mockFutureCosts: FutureCost[] = Array.from({ length: 20 }, () => generateFutureCost())

const currentDate = new Date()
export const mockCashFlow: CashFlow[] = (() => {
  const cashFlows: CashFlow[] = []
  let cumulativeTotal = 0

  for (let i = 0; i < 12; i++) {
    const month = addMonths(startOfMonth(currentDate), i - 6)
    const cashFlow = generateCashFlow(month)
    cashFlow.forecast = i >= 6

    cumulativeTotal += cashFlow.netFlow
    cashFlow.cumulativeFlow = cumulativeTotal

    cashFlows.push(cashFlow)
  }

  return cashFlows
})()

export const mockFinancialKPI = generateFinancialKPI()

export const mockExpenseForecasts: ExpenseForecast[] = Array.from({ length: 12 }, (_, i) => {
  const month = addMonths(startOfMonth(currentDate), i)
  return generateExpenseForecast(month, i < 6)
})