import { faker } from '@faker-js/faker'
import type { Employee } from '@/lib/schemas/employee.schema'

const roles = ['manager', 'guide', 'driver', 'accountant', 'sales', 'support', 'admin'] as const
const departments = ['Туризм', 'Финансы', 'Продажи', 'Поддержка', 'Администрация', 'Транспорт']
const statuses = ['active', 'on_leave', 'terminated'] as const
const banks = ['Капитал банк', 'Узпромстройбанк', 'Асака банк', 'Национальный банк', 'Ипотека банк']

export function generateMockEmployee(): Employee {
  const role = faker.helpers.arrayElement(roles)
  const status = faker.helpers.weightedArrayElement([
    { weight: 8, value: 'active' },
    { weight: 1, value: 'on_leave' },
    { weight: 1, value: 'terminated' }
  ]) as typeof statuses[number]

  const hireDate = faker.date.between({ from: '2018-01-01', to: '2023-12-31' })
  const terminationDate = status === 'terminated'
    ? faker.date.between({ from: hireDate, to: new Date() })
    : undefined

  // Базовая зарплата в зависимости от роли (в сумах)
  const salaryRanges = {
    admin: { min: 15000000, max: 25000000 },
    manager: { min: 10000000, max: 18000000 },
    accountant: { min: 8000000, max: 15000000 },
    sales: { min: 6000000, max: 12000000 },
    guide: { min: 5000000, max: 10000000 },
    driver: { min: 4000000, max: 8000000 },
    support: { min: 3000000, max: 6000000 }
  }

  const baseSalary = faker.number.int(salaryRanges[role])

  // Департамент в зависимости от роли
  const departmentByRole = {
    admin: 'Администрация',
    manager: faker.helpers.arrayElement(['Туризм', 'Продажи']),
    accountant: 'Финансы',
    sales: 'Продажи',
    guide: 'Туризм',
    driver: 'Транспорт',
    support: 'Поддержка'
  }

  // Должность в зависимости от роли
  const positionByRole = {
    admin: 'Администратор',
    manager: faker.helpers.arrayElement(['Менеджер по туризму', 'Руководитель отдела']),
    accountant: faker.helpers.arrayElement(['Главный бухгалтер', 'Бухгалтер']),
    sales: faker.helpers.arrayElement(['Менеджер по продажам', 'Специалист по продажам']),
    guide: faker.helpers.arrayElement(['Гид-переводчик', 'Экскурсовод', 'Старший гид']),
    driver: faker.helpers.arrayElement(['Водитель автобуса', 'Водитель легкового авто']),
    support: faker.helpers.arrayElement(['Специалист поддержки', 'Менеджер по работе с клиентами'])
  }

  const firstName = faker.person.firstName()
  const lastName = faker.person.lastName()
  const middleName = faker.person.middleName()

  return {
    id: faker.string.uuid(),
    firstName,
    lastName,
    middleName,
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    phone: `+998${faker.number.int({ min: 900000000, max: 999999999 })}`,
    role,
    department: departmentByRole[role],
    position: positionByRole[role],
    hireDate,
    birthDate: faker.date.birthdate({ min: 25, max: 60, mode: 'age' }),
    address: `${faker.location.city()}, ${faker.location.streetAddress()}`,

    baseSalary,
    bonusPercentage: faker.number.int({ min: 0, max: 30 }),
    taxRate: 12, // Стандартная ставка подоходного налога в Узбекистане
    socialTaxRate: 12, // Социальный налог

    bankAccount: faker.finance.accountNumber(20),
    bankName: faker.helpers.arrayElement(banks),

    passportSeries: `${faker.string.alpha({ length: 2, casing: 'upper' })}`,
    passportNumber: faker.string.numeric(7),
    inn: faker.string.numeric(9),
    inps: faker.string.numeric(14),

    status,
    terminationDate,
    notes: faker.datatype.boolean(0.3) ? faker.lorem.sentence() : undefined,

    createdAt: hireDate,
    updatedAt: faker.date.recent()
  }
}

export const mockEmployees: Employee[] = Array.from({ length: 50 }, generateMockEmployee)

// Добавим несколько конкретных сотрудников для тестирования
const specificEmployees: Employee[] = [
  {
    id: 'emp-001',
    firstName: 'Алишер',
    lastName: 'Каримов',
    middleName: 'Рустамович',
    email: 'a.karimov@tourcrm.uz',
    phone: '+998901234567',
    role: 'admin',
    department: 'Администрация',
    position: 'Генеральный директор',
    hireDate: new Date('2018-01-15'),
    birthDate: new Date('1980-05-20'),
    address: 'Ташкент, ул. Амира Темура, 100',
    baseSalary: 25000000,
    bonusPercentage: 50,
    taxRate: 12,
    socialTaxRate: 12,
    bankAccount: '20208000000123456789',
    bankName: 'Капитал банк',
    passportSeries: 'AA',
    passportNumber: '1234567',
    inn: '123456789',
    inps: '12345678901234',
    status: 'active',
    createdAt: new Date('2018-01-15'),
    updatedAt: new Date()
  },
  {
    id: 'emp-002',
    firstName: 'Гульнара',
    lastName: 'Юсупова',
    middleName: 'Бахтияровна',
    email: 'g.yusupova@tourcrm.uz',
    phone: '+998901234568',
    role: 'accountant',
    department: 'Финансы',
    position: 'Главный бухгалтер',
    hireDate: new Date('2019-03-01'),
    birthDate: new Date('1985-09-15'),
    address: 'Ташкент, ул. Навои, 50',
    baseSalary: 15000000,
    bonusPercentage: 20,
    taxRate: 12,
    socialTaxRate: 12,
    bankAccount: '20208000000234567890',
    bankName: 'Асака банк',
    passportSeries: 'AB',
    passportNumber: '2345678',
    inn: '234567890',
    inps: '23456789012345',
    status: 'active',
    createdAt: new Date('2019-03-01'),
    updatedAt: new Date()
  },
  {
    id: 'emp-003',
    firstName: 'Рустам',
    lastName: 'Мирзаев',
    email: 'r.mirzaev@tourcrm.uz',
    phone: '+998901234569',
    role: 'guide',
    department: 'Туризм',
    position: 'Старший гид',
    hireDate: new Date('2020-06-15'),
    birthDate: new Date('1990-12-10'),
    address: 'Самарканд, ул. Регистан, 25',
    baseSalary: 10000000,
    bonusPercentage: 15,
    taxRate: 12,
    socialTaxRate: 12,
    bankAccount: '20208000000345678901',
    bankName: 'Узпромстройбанк',
    passportSeries: 'AC',
    passportNumber: '3456789',
    inn: '345678901',
    inps: '34567890123456',
    status: 'active',
    createdAt: new Date('2020-06-15'),
    updatedAt: new Date()
  }
]

// Объединяем конкретных сотрудников с сгенерированными
export const allMockEmployees = [...specificEmployees, ...mockEmployees]

// Функции для работы с mock данными
export function getEmployeeById(id: string): Employee | undefined {
  return allMockEmployees.find(emp => emp.id === id)
}

export function getEmployeesByRole(role: string): Employee[] {
  return allMockEmployees.filter(emp => emp.role === role)
}

export function getEmployeesByDepartment(department: string): Employee[] {
  return allMockEmployees.filter(emp => emp.department === department)
}

export function getActiveEmployees(): Employee[] {
  return allMockEmployees.filter(emp => emp.status === 'active')
}

export function calculateMonthlySalaryExpense(): number {
  return getActiveEmployees().reduce((total, emp) => total + emp.baseSalary, 0)
}