"use server";

import {
  Employee,
  CreateEmployee,
  UpdateEmployee,
  EmployeeFilter,
} from "@/lib/schemas/employee.schema";
import {
  allMockEmployees,
  generateMockEmployee,
  getEmployeeById,
  getEmployeesByRole,
  getEmployeesByDepartment,
  getActiveEmployees,
  calculateMonthlySalaryExpense,
} from "@/lib/mock-data/employees";

// Имитация задержки сети
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Получить всех сотрудников с фильтрами
export async function getEmployees(filter?: EmployeeFilter): Promise<Employee[]> {
  await delay(300);

  let employees = [...allMockEmployees];

  if (filter) {
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      employees = employees.filter(
        (emp) =>
          emp.firstName.toLowerCase().includes(searchLower) ||
          emp.lastName.toLowerCase().includes(searchLower) ||
          emp.email.toLowerCase().includes(searchLower) ||
          emp.phone.includes(filter.search!)
      );
    }

    if (filter.role) {
      employees = employees.filter((emp) => emp.role === filter.role);
    }

    if (filter.department) {
      employees = employees.filter((emp) => emp.department === filter.department);
    }

    if (filter.status) {
      employees = employees.filter((emp) => emp.status === filter.status);
    }

    if (filter.minSalary) {
      employees = employees.filter((emp) => emp.baseSalary >= filter.minSalary!);
    }

    if (filter.maxSalary) {
      employees = employees.filter((emp) => emp.baseSalary <= filter.maxSalary!);
    }
  }

  return employees.sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}

// Получить сотрудника по ID
export async function getEmployee(id: string): Promise<Employee | null> {
  await delay(200);
  const employee = getEmployeeById(id);
  return employee || null;
}

// Создать нового сотрудника
export async function createEmployee(data: CreateEmployee): Promise<Employee> {
  await delay(500);

  const newEmployee: Employee = {
    id: `emp-${Date.now()}`,
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // В реальном приложении здесь был бы вызов API
  // Для демо просто возвращаем созданного сотрудника
  allMockEmployees.unshift(newEmployee);

  return newEmployee;
}

// Обновить сотрудника
export async function updateEmployee(
  id: string,
  data: UpdateEmployee
): Promise<Employee | null> {
  await delay(500);

  const employeeIndex = allMockEmployees.findIndex((emp) => emp.id === id);
  if (employeeIndex === -1) {
    return null;
  }

  const updatedEmployee = {
    ...allMockEmployees[employeeIndex],
    ...data,
    updatedAt: new Date(),
  };

  allMockEmployees[employeeIndex] = updatedEmployee;

  return updatedEmployee;
}

// Удалить сотрудника (мягкое удаление - изменение статуса)
export async function deleteEmployee(id: string): Promise<boolean> {
  await delay(500);

  const employeeIndex = allMockEmployees.findIndex((emp) => emp.id === id);
  if (employeeIndex === -1) {
    return false;
  }

  // Мягкое удаление - меняем статус на terminated
  allMockEmployees[employeeIndex] = {
    ...allMockEmployees[employeeIndex],
    status: "terminated",
    terminationDate: new Date(),
    updatedAt: new Date(),
  };

  return true;
}

// Получить статистику по сотрудникам
export async function getEmployeeStatistics() {
  await delay(200);

  const activeEmployees = getActiveEmployees();
  const totalEmployees = allMockEmployees.length;
  const terminatedEmployees = allMockEmployees.filter(
    (emp) => emp.status === "terminated"
  ).length;
  const onLeaveEmployees = allMockEmployees.filter(
    (emp) => emp.status === "on_leave"
  ).length;

  const monthlySalaryExpense = calculateMonthlySalaryExpense();

  const departmentStats = allMockEmployees.reduce((acc, emp) => {
    if (!acc[emp.department]) {
      acc[emp.department] = {
        count: 0,
        totalSalary: 0,
      };
    }
    acc[emp.department].count++;
    acc[emp.department].totalSalary += emp.baseSalary;
    return acc;
  }, {} as Record<string, { count: number; totalSalary: number }>);

  const roleStats = allMockEmployees.reduce((acc, emp) => {
    if (!acc[emp.role]) {
      acc[emp.role] = {
        count: 0,
        totalSalary: 0,
      };
    }
    acc[emp.role].count++;
    acc[emp.role].totalSalary += emp.baseSalary;
    return acc;
  }, {} as Record<string, { count: number; totalSalary: number }>);

  return {
    totalEmployees,
    activeEmployees: activeEmployees.length,
    terminatedEmployees,
    onLeaveEmployees,
    monthlySalaryExpense,
    departmentStats,
    roleStats,
  };
}

// Получить сотрудников по роли
export async function getEmployeesByRoleAction(
  role: string
): Promise<Employee[]> {
  await delay(200);
  return getEmployeesByRole(role);
}

// Получить сотрудников по отделу
export async function getEmployeesByDepartmentAction(
  department: string
): Promise<Employee[]> {
  await delay(200);
  return getEmployeesByDepartment(department);
}

// Получить список отделов
export async function getDepartments(): Promise<string[]> {
  await delay(100);
  const departments = new Set(allMockEmployees.map((emp) => emp.department));
  return Array.from(departments);
}

// Получить список должностей
export async function getPositions(): Promise<string[]> {
  await delay(100);
  const positions = new Set(allMockEmployees.map((emp) => emp.position));
  return Array.from(positions);
}

// Рассчитать зарплату сотрудника с учетом бонусов и налогов
export async function calculateEmployeeSalary(employeeId: string) {
  await delay(200);

  const employee = getEmployeeById(employeeId);
  if (!employee) {
    throw new Error("Сотрудник не найден");
  }

  const baseSalary = employee.baseSalary;
  const bonusAmount = (baseSalary * employee.bonusPercentage) / 100;
  const totalBeforeTax = baseSalary + bonusAmount;
  const incomeTax = (totalBeforeTax * employee.taxRate) / 100;
  const socialTax = (totalBeforeTax * employee.socialTaxRate) / 100;
  const pensionContribution = totalBeforeTax * 0.01; // 1% пенсионные взносы

  const totalDeductions = incomeTax + socialTax + pensionContribution;
  const netSalary = totalBeforeTax - totalDeductions;

  return {
    baseSalary,
    bonusAmount,
    totalBeforeTax,
    incomeTax,
    socialTax,
    pensionContribution,
    totalDeductions,
    netSalary,
  };
}

// Импортировать сотрудников из CSV (mock)
export async function importEmployeesFromCSV(csvData: string): Promise<{
  success: number;
  failed: number;
  errors: string[];
}> {
  await delay(1000);

  // Mock импорта - в реальном приложении здесь был бы парсинг CSV
  const newEmployees = Array.from({ length: 5 }, generateMockEmployee);
  allMockEmployees.push(...newEmployees);

  return {
    success: 5,
    failed: 0,
    errors: [],
  };
}

// Экспортировать сотрудников в CSV
export async function exportEmployeesToCSV(): Promise<string> {
  await delay(500);

  const headers = [
    "ID",
    "Имя",
    "Фамилия",
    "Отчество",
    "Email",
    "Телефон",
    "Роль",
    "Отдел",
    "Должность",
    "Зарплата",
    "Статус",
  ];

  const rows = allMockEmployees.map((emp) => [
    emp.id,
    emp.firstName,
    emp.lastName,
    emp.middleName || "",
    emp.email,
    emp.phone,
    emp.role,
    emp.department,
    emp.position,
    emp.baseSalary.toString(),
    emp.status,
  ]);

  const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");

  return csv;
}