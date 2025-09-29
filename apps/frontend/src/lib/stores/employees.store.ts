import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Employee, EmployeeFilter, CreateEmployee, UpdateEmployee } from '@/lib/schemas/employee.schema'
import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStatistics,
  getDepartments,
  getPositions,
  calculateEmployeeSalary,
} from '@/app/actions/employees.actions'

interface EmployeeState {
  employees: Employee[]
  selectedEmployee: Employee | null
  filters: EmployeeFilter
  statistics: {
    totalEmployees: number
    activeEmployees: number
    terminatedEmployees: number
    onLeaveEmployees: number
    monthlySalaryExpense: number
    departmentStats: Record<string, { count: number; totalSalary: number }>
    roleStats: Record<string, { count: number; totalSalary: number }>
  } | null
  departments: string[]
  positions: string[]
  isLoading: boolean
  error: string | null

  // Actions
  loadEmployees: (filter?: EmployeeFilter) => Promise<void>
  loadEmployee: (id: string) => Promise<void>
  addEmployee: (data: CreateEmployee) => Promise<Employee>
  editEmployee: (id: string, data: UpdateEmployee) => Promise<void>
  removeEmployee: (id: string) => Promise<void>
  setSelectedEmployee: (employee: Employee | null) => void
  setFilters: (filters: EmployeeFilter) => void
  loadStatistics: () => Promise<void>
  loadDepartments: () => Promise<void>
  loadPositions: () => Promise<void>
  calculateSalary: (employeeId: string) => Promise<{
    baseSalary: number
    bonusAmount: number
    totalBeforeTax: number
    incomeTax: number
    socialTax: number
    pensionContribution: number
    totalDeductions: number
    netSalary: number
  }>
  clearError: () => void
  reset: () => void
}

const initialState = {
  employees: [],
  selectedEmployee: null,
  filters: {},
  statistics: null,
  departments: [],
  positions: [],
  isLoading: false,
  error: null,
}

export const useEmployeeStore = create<EmployeeState>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        loadEmployees: async (filter) => {
          set({ isLoading: true, error: null })
          try {
            const employees = await getEmployees(filter || get().filters)
            set({ employees, isLoading: false })
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        loadEmployee: async (id) => {
          set({ isLoading: true, error: null })
          try {
            const employee = await getEmployee(id)
            if (employee) {
              set({ selectedEmployee: employee, isLoading: false })
            } else {
              set({ error: 'Сотрудник не найден', isLoading: false })
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        addEmployee: async (data) => {
          set({ isLoading: true, error: null })
          try {
            const newEmployee = await createEmployee(data)
            set((state) => ({
              employees: [newEmployee, ...state.employees],
              isLoading: false,
            }))
            return newEmployee
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
            throw error
          }
        },

        editEmployee: async (id, data) => {
          set({ isLoading: true, error: null })
          try {
            const updatedEmployee = await updateEmployee(id, data)
            if (updatedEmployee) {
              set((state) => ({
                employees: state.employees.map((emp) =>
                  emp.id === id ? updatedEmployee : emp
                ),
                selectedEmployee:
                  state.selectedEmployee?.id === id
                    ? updatedEmployee
                    : state.selectedEmployee,
                isLoading: false,
              }))
            } else {
              set({ error: 'Не удалось обновить сотрудника', isLoading: false })
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        removeEmployee: async (id) => {
          set({ isLoading: true, error: null })
          try {
            const success = await deleteEmployee(id)
            if (success) {
              set((state) => ({
                employees: state.employees.filter((emp) => emp.id !== id),
                selectedEmployee:
                  state.selectedEmployee?.id === id ? null : state.selectedEmployee,
                isLoading: false,
              }))
            } else {
              set({ error: 'Не удалось удалить сотрудника', isLoading: false })
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        setSelectedEmployee: (employee) => {
          set({ selectedEmployee: employee })
        },

        setFilters: (filters) => {
          set({ filters })
        },

        loadStatistics: async () => {
          set({ isLoading: true, error: null })
          try {
            const statistics = await getEmployeeStatistics()
            set({ statistics, isLoading: false })
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        loadDepartments: async () => {
          try {
            const departments = await getDepartments()
            set({ departments })
          } catch (error) {
            set({ error: (error as Error).message })
          }
        },

        loadPositions: async () => {
          try {
            const positions = await getPositions()
            set({ positions })
          } catch (error) {
            set({ error: (error as Error).message })
          }
        },

        calculateSalary: async (employeeId) => {
          try {
            const salaryData = await calculateEmployeeSalary(employeeId)
            return salaryData
          } catch (error) {
            set({ error: (error as Error).message })
            throw error
          }
        },

        clearError: () => {
          set({ error: null })
        },

        reset: () => {
          set(initialState)
        },
      }),
      {
        name: 'employee-storage',
        partialize: (state) => ({
          filters: state.filters,
        }),
      }
    )
  )
)