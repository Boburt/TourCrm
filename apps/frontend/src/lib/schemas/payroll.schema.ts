import { z } from 'zod'

export const PayrollStatus = {
  DRAFT: 'draft',
  APPROVED: 'approved',
  PAID: 'paid',
  CANCELLED: 'cancelled'
} as const

export type PayrollStatusType = (typeof PayrollStatus)[keyof typeof PayrollStatus]

export const PayrollType = {
  SALARY: 'salary',
  BONUS: 'bonus',
  ADVANCE: 'advance',
  VACATION: 'vacation',
  SICK_LEAVE: 'sick_leave',
  OTHER: 'other'
} as const

export type PayrollTypeType = (typeof PayrollType)[keyof typeof PayrollType]

export const payrollSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  employeeName: z.string(), // Денормализованное поле для удобства отображения
  period: z.object({
    month: z.number().min(1).max(12),
    year: z.number().min(2020).max(2100)
  }),

  // Начисления
  baseSalary: z.number().min(0),
  bonusAmount: z.number().min(0).default(0),
  overtimeHours: z.number().min(0).default(0),
  overtimeAmount: z.number().min(0).default(0),
  vacationPay: z.number().min(0).default(0),
  sickLeavePay: z.number().min(0).default(0),
  otherPayments: z.number().min(0).default(0),

  // Вычеты
  incomeTax: z.number().min(0).default(0), // Подоходный налог
  socialTax: z.number().min(0).default(0), // Социальный налог
  pensionContribution: z.number().min(0).default(0), // Пенсионные взносы
  advancePayment: z.number().min(0).default(0), // Аванс
  fines: z.number().min(0).default(0), // Штрафы
  otherDeductions: z.number().min(0).default(0), // Прочие вычеты

  // Итоговые суммы
  totalAccrued: z.number().min(0), // Всего начислено
  totalDeductions: z.number().min(0), // Всего вычетов
  netPay: z.number().min(0), // К выплате

  // Информация о платеже
  paymentMethod: z.enum(['cash', 'bank_transfer', 'card']).default('bank_transfer'),
  paymentDate: z.date().optional(),
  paymentReference: z.string().optional(),

  type: z.enum(['salary', 'bonus', 'advance', 'vacation', 'sick_leave', 'other']).default('salary'),
  status: z.enum(['draft', 'approved', 'paid', 'cancelled']).default('draft'),

  // Метаданные
  approvedBy: z.string().optional(),
  approvedAt: z.date().optional(),
  paidBy: z.string().optional(),
  paidAt: z.date().optional(),
  notes: z.string().optional(),

  createdAt: z.date(),
  updatedAt: z.date()
})

export type Payroll = z.infer<typeof payrollSchema>

export const createPayrollSchema = payrollSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
})

export type CreatePayroll = z.infer<typeof createPayrollSchema>

export const updatePayrollSchema = payrollSchema.partial().omit({
  id: true,
  createdAt: true,
  updatedAt: true
})

export type UpdatePayroll = z.infer<typeof updatePayrollSchema>

// Схема для фильтрации зарплатных ведомостей
export const payrollFilterSchema = z.object({
  employeeId: z.string().optional(),
  month: z.number().min(1).max(12).optional(),
  year: z.number().min(2020).max(2100).optional(),
  status: z.enum(['draft', 'approved', 'paid', 'cancelled']).optional(),
  type: z.enum(['salary', 'bonus', 'advance', 'vacation', 'sick_leave', 'other']).optional(),
  minAmount: z.number().optional(),
  maxAmount: z.number().optional()
})

export type PayrollFilter = z.infer<typeof payrollFilterSchema>

// Схема для балансового отчета
export const balanceSheetSchema = z.object({
  period: z.object({
    startDate: z.date(),
    endDate: z.date()
  }),

  // Активы
  assets: z.object({
    // Текущие активы
    currentAssets: z.object({
      cash: z.number(),
      bankAccounts: z.number(),
      accountsReceivable: z.number(), // Дебиторская задолженность
      prepaidExpenses: z.number(),
      total: z.number()
    }),
    // Долгосрочные активы
    fixedAssets: z.object({
      propertyEquipment: z.number(),
      vehicles: z.number(),
      intangibleAssets: z.number(),
      depreciation: z.number(),
      total: z.number()
    }),
    totalAssets: z.number()
  }),

  // Обязательства
  liabilities: z.object({
    // Текущие обязательства
    currentLiabilities: z.object({
      accountsPayable: z.number(), // Кредиторская задолженность
      salariesPayable: z.number(), // Задолженность по зарплате
      taxesPayable: z.number(), // Налоговые обязательства
      shortTermDebt: z.number(),
      total: z.number()
    }),
    // Долгосрочные обязательства
    longTermLiabilities: z.object({
      longTermDebt: z.number(),
      otherLiabilities: z.number(),
      total: z.number()
    }),
    totalLiabilities: z.number()
  }),

  // Собственный капитал
  equity: z.object({
    shareCapital: z.number(), // Уставный капитал
    retainedEarnings: z.number(), // Нераспределенная прибыль
    currentYearProfit: z.number(), // Прибыль текущего года
    reserves: z.number(), // Резервы
    totalEquity: z.number()
  }),

  // Баланс (активы = обязательства + капитал)
  totalLiabilitiesAndEquity: z.number(),

  createdAt: z.date(),
  generatedBy: z.string()
})

export type BalanceSheet = z.infer<typeof balanceSheetSchema>