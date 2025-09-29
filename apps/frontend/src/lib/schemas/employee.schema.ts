import { z } from 'zod'

export const EmployeeRole = {
  MANAGER: 'manager',
  GUIDE: 'guide',
  DRIVER: 'driver',
  ACCOUNTANT: 'accountant',
  SALES: 'sales',
  SUPPORT: 'support',
  ADMIN: 'admin'
} as const

export type EmployeeRoleType = (typeof EmployeeRole)[keyof typeof EmployeeRole]

export const EmployeeStatus = {
  ACTIVE: 'active',
  ON_LEAVE: 'on_leave',
  TERMINATED: 'terminated'
} as const

export type EmployeeStatusType = (typeof EmployeeStatus)[keyof typeof EmployeeStatus]

export const employeeSchema = z.object({
  id: z.string(),
  firstName: z.string().min(1, 'Имя обязательно'),
  lastName: z.string().min(1, 'Фамилия обязательна'),
  middleName: z.string().optional(),
  email: z.string().email('Неверный формат email'),
  phone: z.string().min(10, 'Телефон обязателен'),
  role: z.enum(['manager', 'guide', 'driver', 'accountant', 'sales', 'support', 'admin']),
  department: z.string().min(1, 'Отдел обязателен'),
  position: z.string().min(1, 'Должность обязательна'),
  hireDate: z.date(),
  birthDate: z.date().optional(),
  address: z.string().optional(),

  // Финансовая информация
  baseSalary: z.number().min(0, 'Зарплата не может быть отрицательной'),
  bonusPercentage: z.number().min(0).max(100).default(0),
  taxRate: z.number().min(0).max(100).default(12), // Подоходный налог в Узбекистане
  socialTaxRate: z.number().min(0).max(100).default(12), // Социальный налог

  // Банковская информация
  bankAccount: z.string().optional(),
  bankName: z.string().optional(),

  // Документы
  passportSeries: z.string().optional(),
  passportNumber: z.string().optional(),
  inn: z.string().optional(), // ИНН
  inps: z.string().optional(), // ИНПС

  status: z.enum(['active', 'on_leave', 'terminated']).default('active'),
  terminationDate: z.date().optional(),
  notes: z.string().optional(),

  createdAt: z.date(),
  updatedAt: z.date()
})

export type Employee = z.infer<typeof employeeSchema>

export const createEmployeeSchema = employeeSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
})

export type CreateEmployee = z.infer<typeof createEmployeeSchema>

export const updateEmployeeSchema = employeeSchema.partial().omit({
  id: true,
  createdAt: true,
  updatedAt: true
})

export type UpdateEmployee = z.infer<typeof updateEmployeeSchema>

// Схема для списка сотрудников с фильтрами
export const employeeFilterSchema = z.object({
  search: z.string().optional(),
  role: z.enum(['manager', 'guide', 'driver', 'accountant', 'sales', 'support', 'admin']).optional(),
  department: z.string().optional(),
  status: z.enum(['active', 'on_leave', 'terminated']).optional(),
  minSalary: z.number().optional(),
  maxSalary: z.number().optional()
})

export type EmployeeFilter = z.infer<typeof employeeFilterSchema>