import { faker } from '@faker-js/faker'
import type { Payroll, BalanceSheet } from '@/lib/schemas/payroll.schema'
import { allMockEmployees, getActiveEmployees } from './employees'

const payrollTypes = ['salary', 'bonus', 'advance', 'vacation', 'sick_leave', 'other'] as const
const payrollStatuses = ['draft', 'approved', 'paid', 'cancelled'] as const
const paymentMethods = ['cash', 'bank_transfer', 'card'] as const

export function generateMockPayroll(
  employeeId: string,
  month: number,
  year: number,
  status: typeof payrollStatuses[number] = 'paid'
): Payroll | null {
  const employee = allMockEmployees.find(emp => emp.id === employeeId)
  if (!employee) return null

  const baseSalary = employee.baseSalary
  const bonusAmount = (baseSalary * employee.bonusPercentage) / 100

  // Расчет налогов
  const totalAccruedBeforeTax = baseSalary + bonusAmount
  const incomeTax = (totalAccruedBeforeTax * employee.taxRate) / 100
  const socialTax = (totalAccruedBeforeTax * employee.socialTaxRate) / 100
  const pensionContribution = totalAccruedBeforeTax * 0.01 // 1% пенсионные взносы

  // Дополнительные начисления (иногда)
  const overtimeHours = faker.datatype.boolean(0.2) ? faker.number.int({ min: 0, max: 40 }) : 0
  const overtimeAmount = overtimeHours * (baseSalary / 160) * 1.5 // 1.5x ставка за сверхурочные

  // Авансовые платежи (обычно 40% от зарплаты в середине месяца)
  const advancePayment = faker.datatype.boolean(0.8) ? baseSalary * 0.4 : 0

  const totalAccrued = baseSalary + bonusAmount + overtimeAmount
  const totalDeductions = incomeTax + socialTax + pensionContribution + advancePayment
  const netPay = totalAccrued - totalDeductions

  // Даты платежей
  const paymentDate = status === 'paid'
    ? new Date(year, month, faker.number.int({ min: 5, max: 10 }))
    : undefined

  const createdDate = new Date(year, month - 1, 1)
  const approvedDate = status !== 'draft'
    ? new Date(year, month - 1, faker.number.int({ min: 25, max: 28 }))
    : undefined

  return {
    id: faker.string.uuid(),
    employeeId,
    employeeName: `${employee.lastName} ${employee.firstName} ${employee.middleName || ''}`.trim(),
    period: { month, year },

    baseSalary,
    bonusAmount,
    overtimeHours,
    overtimeAmount,
    vacationPay: 0,
    sickLeavePay: 0,
    otherPayments: 0,

    incomeTax,
    socialTax,
    pensionContribution,
    advancePayment,
    fines: faker.datatype.boolean(0.05) ? faker.number.int({ min: 50000, max: 500000 }) : 0,
    otherDeductions: 0,

    totalAccrued,
    totalDeductions,
    netPay,

    paymentMethod: faker.helpers.arrayElement(paymentMethods),
    paymentDate,
    paymentReference: status === 'paid' ? `PAY-${year}${month.toString().padStart(2, '0')}-${faker.string.numeric(6)}` : undefined,

    type: 'salary',
    status,

    approvedBy: status !== 'draft' ? 'Г. Юсупова' : undefined,
    approvedAt: approvedDate,
    paidBy: status === 'paid' ? 'Финансовый отдел' : undefined,
    paidAt: paymentDate,
    notes: faker.datatype.boolean(0.1) ? faker.lorem.sentence() : undefined,

    createdAt: createdDate,
    updatedAt: new Date()
  }
}

// Генерируем зарплатные ведомости за последние 12 месяцев
export function generatePayrollHistory(): Payroll[] {
  const payrolls: Payroll[] = []
  const currentDate = new Date()
  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth() + 1

  // Генерируем данные за последние 12 месяцев
  for (let i = 11; i >= 0; i--) {
    const date = new Date(currentYear, currentMonth - i - 1)
    const month = date.getMonth() + 1
    const year = date.getFullYear()

    // Для каждого активного сотрудника
    getActiveEmployees().forEach(employee => {
      // Статус зависит от того, насколько это старая запись
      let status: typeof payrollStatuses[number] = 'paid'
      if (i === 0) {
        status = faker.helpers.weightedArrayElement([
          { weight: 1, value: 'draft' },
          { weight: 2, value: 'approved' },
          { weight: 7, value: 'paid' }
        ]) as typeof payrollStatuses[number]
      }

      const payroll = generateMockPayroll(employee.id, month, year, status)
      if (payroll) {
        payrolls.push(payroll)
      }

      // Иногда добавляем бонусы
      if (faker.datatype.boolean(0.2)) {
        const bonusPayroll: Payroll = {
          ...generateMockPayroll(employee.id, month, year, 'paid')!,
          id: faker.string.uuid(),
          type: 'bonus',
          baseSalary: 0,
          bonusAmount: faker.number.int({ min: 500000, max: 5000000 }),
          totalAccrued: faker.number.int({ min: 500000, max: 5000000 }),
          netPay: faker.number.int({ min: 400000, max: 4000000 }),
          notes: 'Премия за выполнение плана'
        }
        payrolls.push(bonusPayroll)
      }
    })
  }

  return payrolls
}

export const mockPayrolls = generatePayrollHistory()

// Функция для генерации балансового отчета
export function generateMockBalanceSheet(startDate: Date, endDate: Date): BalanceSheet {
  // Расчет активов
  const cash = faker.number.int({ min: 50000000, max: 200000000 })
  const bankAccounts = faker.number.int({ min: 100000000, max: 500000000 })
  const accountsReceivable = faker.number.int({ min: 30000000, max: 150000000 })
  const prepaidExpenses = faker.number.int({ min: 10000000, max: 50000000 })

  const currentAssetsTotal = cash + bankAccounts + accountsReceivable + prepaidExpenses

  const propertyEquipment = faker.number.int({ min: 200000000, max: 800000000 })
  const vehicles = faker.number.int({ min: 100000000, max: 400000000 })
  const intangibleAssets = faker.number.int({ min: 20000000, max: 100000000 })
  const depreciation = faker.number.int({ min: 50000000, max: 200000000 })

  const fixedAssetsTotal = propertyEquipment + vehicles + intangibleAssets - depreciation

  const totalAssets = currentAssetsTotal + fixedAssetsTotal

  // Расчет обязательств
  const accountsPayable = faker.number.int({ min: 20000000, max: 100000000 })
  const salariesPayable = faker.number.int({ min: 30000000, max: 150000000 })
  const taxesPayable = faker.number.int({ min: 10000000, max: 50000000 })
  const shortTermDebt = faker.number.int({ min: 0, max: 100000000 })

  const currentLiabilitiesTotal = accountsPayable + salariesPayable + taxesPayable + shortTermDebt

  const longTermDebt = faker.number.int({ min: 0, max: 300000000 })
  const otherLiabilities = faker.number.int({ min: 0, max: 50000000 })

  const longTermLiabilitiesTotal = longTermDebt + otherLiabilities

  const totalLiabilities = currentLiabilitiesTotal + longTermLiabilitiesTotal

  // Расчет собственного капитала
  const shareCapital = faker.number.int({ min: 100000000, max: 500000000 })
  const retainedEarnings = faker.number.int({ min: 50000000, max: 300000000 })
  const currentYearProfit = faker.number.int({ min: -50000000, max: 200000000 })
  const reserves = faker.number.int({ min: 10000000, max: 100000000 })

  const totalEquity = shareCapital + retainedEarnings + currentYearProfit + reserves

  return {
    period: { startDate, endDate },

    assets: {
      currentAssets: {
        cash,
        bankAccounts,
        accountsReceivable,
        prepaidExpenses,
        total: currentAssetsTotal
      },
      fixedAssets: {
        propertyEquipment,
        vehicles,
        intangibleAssets,
        depreciation,
        total: fixedAssetsTotal
      },
      totalAssets
    },

    liabilities: {
      currentLiabilities: {
        accountsPayable,
        salariesPayable,
        taxesPayable,
        shortTermDebt,
        total: currentLiabilitiesTotal
      },
      longTermLiabilities: {
        longTermDebt,
        otherLiabilities,
        total: longTermLiabilitiesTotal
      },
      totalLiabilities
    },

    equity: {
      shareCapital,
      retainedEarnings,
      currentYearProfit,
      reserves,
      totalEquity
    },

    totalLiabilitiesAndEquity: totalLiabilities + totalEquity,

    createdAt: new Date(),
    generatedBy: 'Система финансовой отчетности'
  }
}

// Функции для работы с mock данными
export function getPayrollsByEmployee(employeeId: string): Payroll[] {
  return mockPayrolls.filter(p => p.employeeId === employeeId)
}

export function getPayrollsByPeriod(month: number, year: number): Payroll[] {
  return mockPayrolls.filter(p => p.period.month === month && p.period.year === year)
}

export function getPayrollsByStatus(status: typeof payrollStatuses[number]): Payroll[] {
  return mockPayrolls.filter(p => p.status === status)
}

export function calculateTotalPayrollExpense(month: number, year: number): number {
  const payrolls = getPayrollsByPeriod(month, year)
  return payrolls.reduce((total, p) => total + p.netPay, 0)
}

export function calculateYearlyPayrollExpense(year: number): number {
  const payrolls = mockPayrolls.filter(p => p.period.year === year)
  return payrolls.reduce((total, p) => total + p.netPay, 0)
}

// Экспорт mock баланса за текущий период
export const mockBalanceSheet = generateMockBalanceSheet(
  new Date(new Date().getFullYear(), 0, 1), // начало года
  new Date() // сегодня
)