"use server";

import {
  Payroll,
  CreatePayroll,
  UpdatePayroll,
  PayrollFilter,
  BalanceSheet,
} from "@/lib/schemas/payroll.schema";
import {
  mockPayrolls,
  mockBalanceSheet,
  generateMockPayroll,
  generateMockBalanceSheet,
  getPayrollsByEmployee,
  getPayrollsByPeriod,
  getPayrollsByStatus,
  calculateTotalPayrollExpense,
  calculateYearlyPayrollExpense,
} from "@/lib/mock-data/payrolls";
import { getEmployeeById } from "@/lib/mock-data/employees";

// Имитация задержки сети
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Получить все зарплатные ведомости с фильтрами
export async function getPayrolls(filter?: PayrollFilter): Promise<Payroll[]> {
  await delay(300);

  let payrolls = [...mockPayrolls];

  if (filter) {
    if (filter.employeeId) {
      payrolls = payrolls.filter((p) => p.employeeId === filter.employeeId);
    }

    if (filter.month) {
      payrolls = payrolls.filter((p) => p.period.month === filter.month);
    }

    if (filter.year) {
      payrolls = payrolls.filter((p) => p.period.year === filter.year);
    }

    if (filter.status) {
      payrolls = payrolls.filter((p) => p.status === filter.status);
    }

    if (filter.type) {
      payrolls = payrolls.filter((p) => p.type === filter.type);
    }

    if (filter.minAmount) {
      payrolls = payrolls.filter((p) => p.netPay >= filter.minAmount!);
    }

    if (filter.maxAmount) {
      payrolls = payrolls.filter((p) => p.netPay <= filter.maxAmount!);
    }
  }

  return payrolls.sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}

// Получить зарплатную ведомость по ID
export async function getPayroll(id: string): Promise<Payroll | null> {
  await delay(200);
  const payroll = mockPayrolls.find((p) => p.id === id);
  return payroll || null;
}

// Создать новую зарплатную ведомость
export async function createPayroll(data: CreatePayroll): Promise<Payroll> {
  await delay(500);

  const newPayroll: Payroll = {
    id: `pay-${Date.now()}`,
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // В реальном приложении здесь был бы вызов API
  mockPayrolls.unshift(newPayroll);

  return newPayroll;
}

// Обновить зарплатную ведомость
export async function updatePayroll(
  id: string,
  data: UpdatePayroll
): Promise<Payroll | null> {
  await delay(500);

  const payrollIndex = mockPayrolls.findIndex((p) => p.id === id);
  if (payrollIndex === -1) {
    return null;
  }

  const updatedPayroll = {
    ...mockPayrolls[payrollIndex],
    ...data,
    updatedAt: new Date(),
  };

  mockPayrolls[payrollIndex] = updatedPayroll;

  return updatedPayroll;
}

// Утвердить зарплатную ведомость
export async function approvePayroll(
  id: string,
  approvedBy: string
): Promise<Payroll | null> {
  await delay(500);

  const payrollIndex = mockPayrolls.findIndex((p) => p.id === id);
  if (payrollIndex === -1) {
    return null;
  }

  const updatedPayroll = {
    ...mockPayrolls[payrollIndex],
    status: "approved" as const,
    approvedBy,
    approvedAt: new Date(),
    updatedAt: new Date(),
  };

  mockPayrolls[payrollIndex] = updatedPayroll;

  return updatedPayroll;
}

// Отметить зарплатную ведомость как оплаченную
export async function markPayrollAsPaid(
  id: string,
  paidBy: string,
  paymentReference?: string
): Promise<Payroll | null> {
  await delay(500);

  const payrollIndex = mockPayrolls.findIndex((p) => p.id === id);
  if (payrollIndex === -1) {
    return null;
  }

  const updatedPayroll = {
    ...mockPayrolls[payrollIndex],
    status: "paid" as const,
    paidBy,
    paidAt: new Date(),
    paymentDate: new Date(),
    paymentReference: paymentReference || `PAY-${Date.now()}`,
    updatedAt: new Date(),
  };

  mockPayrolls[payrollIndex] = updatedPayroll;

  return updatedPayroll;
}

// Отменить зарплатную ведомость
export async function cancelPayroll(id: string): Promise<boolean> {
  await delay(500);

  const payrollIndex = mockPayrolls.findIndex((p) => p.id === id);
  if (payrollIndex === -1) {
    return false;
  }

  mockPayrolls[payrollIndex] = {
    ...mockPayrolls[payrollIndex],
    status: "cancelled",
    updatedAt: new Date(),
  };

  return true;
}

// Удалить зарплатную ведомость
export async function deletePayroll(id: string): Promise<boolean> {
  await delay(500);

  const payrollIndex = mockPayrolls.findIndex((p) => p.id === id);
  if (payrollIndex === -1) {
    return false;
  }

  mockPayrolls.splice(payrollIndex, 1);

  return true;
}

// Генерировать зарплатные ведомости для всех активных сотрудников за период
export async function generatePayrollsForPeriod(
  month: number,
  year: number
): Promise<Payroll[]> {
  await delay(1000);

  const generatedPayrolls: Payroll[] = [];

  // Получаем всех активных сотрудников из mock данных
  const { allMockEmployees } = await import("@/lib/mock-data/employees");
  const activeEmployees = allMockEmployees.filter(
    (emp) => emp.status === "active"
  );

  for (const employee of activeEmployees) {
    const payroll = generateMockPayroll(employee.id, month, year, "draft");
    if (payroll) {
      mockPayrolls.push(payroll);
      generatedPayrolls.push(payroll);
    }
  }

  return generatedPayrolls;
}

// Получить статистику по зарплатам
export async function getPayrollStatistics() {
  await delay(300);

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  const currentMonthPayrolls = getPayrollsByPeriod(currentMonth, currentYear);
  const currentMonthExpense = calculateTotalPayrollExpense(
    currentMonth,
    currentYear
  );
  const yearlyExpense = calculateYearlyPayrollExpense(currentYear);

  const statusCounts = {
    draft: mockPayrolls.filter((p) => p.status === "draft").length,
    approved: mockPayrolls.filter((p) => p.status === "approved").length,
    paid: mockPayrolls.filter((p) => p.status === "paid").length,
    cancelled: mockPayrolls.filter((p) => p.status === "cancelled").length,
  };

  const typeCounts = {
    salary: mockPayrolls.filter((p) => p.type === "salary").length,
    bonus: mockPayrolls.filter((p) => p.type === "bonus").length,
    advance: mockPayrolls.filter((p) => p.type === "advance").length,
    vacation: mockPayrolls.filter((p) => p.type === "vacation").length,
    sick_leave: mockPayrolls.filter((p) => p.type === "sick_leave").length,
    other: mockPayrolls.filter((p) => p.type === "other").length,
  };

  // Расчет средних показателей
  const paidPayrolls = mockPayrolls.filter((p) => p.status === "paid");
  const averageSalary =
    paidPayrolls.length > 0
      ? paidPayrolls.reduce((sum, p) => sum + p.baseSalary, 0) /
        paidPayrolls.length
      : 0;
  const averageBonus =
    paidPayrolls.length > 0
      ? paidPayrolls.reduce((sum, p) => sum + p.bonusAmount, 0) /
        paidPayrolls.length
      : 0;
  const averageTax =
    paidPayrolls.length > 0
      ? paidPayrolls.reduce((sum, p) => sum + p.incomeTax + p.socialTax, 0) /
        paidPayrolls.length
      : 0;

  return {
    totalPayrolls: mockPayrolls.length,
    currentMonthPayrolls: currentMonthPayrolls.length,
    currentMonthExpense,
    yearlyExpense,
    statusCounts,
    typeCounts,
    averageSalary,
    averageBonus,
    averageTax,
  };
}

// Получить балансовый отчет
export async function getBalanceSheet(
  startDate: Date,
  endDate: Date
): Promise<BalanceSheet> {
  await delay(500);

  // В реальном приложении здесь был бы расчет на основе реальных данных
  return generateMockBalanceSheet(startDate, endDate);
}

// Получить текущий балансовый отчет
export async function getCurrentBalanceSheet(): Promise<BalanceSheet> {
  await delay(300);
  return mockBalanceSheet;
}

// Экспортировать зарплатные ведомости за период
export async function exportPayrollsForPeriod(
  month: number,
  year: number
): Promise<string> {
  await delay(500);

  const payrolls = getPayrollsByPeriod(month, year);

  const headers = [
    "ID",
    "Сотрудник",
    "Период",
    "База",
    "Бонус",
    "Начислено",
    "НДФЛ",
    "Соц.налог",
    "Вычеты",
    "К выплате",
    "Статус",
  ];

  const rows = payrolls.map((p) => [
    p.id,
    p.employeeName,
    `${p.period.month}/${p.period.year}`,
    p.baseSalary.toString(),
    p.bonusAmount.toString(),
    p.totalAccrued.toString(),
    p.incomeTax.toString(),
    p.socialTax.toString(),
    p.totalDeductions.toString(),
    p.netPay.toString(),
    p.status,
  ]);

  const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");

  return csv;
}

// Рассчитать зарплату для сотрудника
export async function calculatePayrollForEmployee(
  employeeId: string,
  month: number,
  year: number,
  includeBonus: boolean = true,
  overtimeHours: number = 0
): Promise<Omit<Payroll, "id" | "createdAt" | "updatedAt">> {
  await delay(300);

  const employee = getEmployeeById(employeeId);
  if (!employee) {
    throw new Error("Сотрудник не найден");
  }

  const baseSalary = employee.baseSalary;
  const bonusAmount = includeBonus
    ? (baseSalary * employee.bonusPercentage) / 100
    : 0;
  const overtimeAmount = overtimeHours * (baseSalary / 160) * 1.5;

  const totalAccruedBeforeTax = baseSalary + bonusAmount + overtimeAmount;
  const incomeTax = (totalAccruedBeforeTax * employee.taxRate) / 100;
  const socialTax = (totalAccruedBeforeTax * employee.socialTaxRate) / 100;
  const pensionContribution = totalAccruedBeforeTax * 0.01;

  const totalAccrued = totalAccruedBeforeTax;
  const totalDeductions = incomeTax + socialTax + pensionContribution;
  const netPay = totalAccrued - totalDeductions;

  return {
    employeeId,
    employeeName: `${employee.lastName} ${employee.firstName} ${
      employee.middleName || ""
    }`.trim(),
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
    advancePayment: 0,
    fines: 0,
    otherDeductions: 0,
    totalAccrued,
    totalDeductions,
    netPay,
    paymentMethod: "bank_transfer",
    type: "salary",
    status: "draft",
  };
}

// Массовое утверждение зарплатных ведомостей
export async function bulkApprovePayrolls(
  ids: string[],
  approvedBy: string
): Promise<{ success: number; failed: number }> {
  await delay(800);

  let success = 0;
  let failed = 0;

  for (const id of ids) {
    const result = await approvePayroll(id, approvedBy);
    if (result) {
      success++;
    } else {
      failed++;
    }
  }

  return { success, failed };
}

// Массовая оплата зарплатных ведомостей
export async function bulkPayPayrolls(
  ids: string[],
  paidBy: string
): Promise<{ success: number; failed: number }> {
  await delay(1000);

  let success = 0;
  let failed = 0;

  for (const id of ids) {
    const result = await markPayrollAsPaid(id, paidBy);
    if (result) {
      success++;
    } else {
      failed++;
    }
  }

  return { success, failed };
}