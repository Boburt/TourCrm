import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type {
  Payroll,
  PayrollFilter,
  CreatePayroll,
  UpdatePayroll,
  BalanceSheet,
} from '@/lib/schemas/payroll.schema'
import {
  getPayrolls,
  getPayroll,
  createPayroll,
  updatePayroll,
  approvePayroll,
  markPayrollAsPaid,
  cancelPayroll,
  deletePayroll,
  generatePayrollsForPeriod,
  getPayrollStatistics,
  getBalanceSheet,
  getCurrentBalanceSheet,
  calculatePayrollForEmployee,
  bulkApprovePayrolls,
  bulkPayPayrolls,
} from '@/app/actions/payrolls.actions'

interface PayrollState {
  payrolls: Payroll[]
  selectedPayroll: Payroll | null
  filters: PayrollFilter
  statistics: {
    totalPayrolls: number
    currentMonthPayrolls: number
    currentMonthExpense: number
    yearlyExpense: number
    statusCounts: Record<string, number>
    typeCounts: Record<string, number>
    averageSalary: number
    averageBonus: number
    averageTax: number
  } | null
  balanceSheet: BalanceSheet | null
  isLoading: boolean
  error: string | null
  selectedPayrolls: string[] // Для массовых операций

  // Actions
  loadPayrolls: (filter?: PayrollFilter) => Promise<void>
  loadPayroll: (id: string) => Promise<void>
  addPayroll: (data: CreatePayroll) => Promise<Payroll>
  editPayroll: (id: string, data: UpdatePayroll) => Promise<void>
  approve: (id: string, approvedBy: string) => Promise<void>
  markAsPaid: (
    id: string,
    paidBy: string,
    paymentReference?: string
  ) => Promise<void>
  cancel: (id: string) => Promise<void>
  removePayroll: (id: string) => Promise<void>
  generateForPeriod: (month: number, year: number) => Promise<void>
  setSelectedPayroll: (payroll: Payroll | null) => void
  setFilters: (filters: PayrollFilter) => void
  loadStatistics: () => Promise<void>
  loadBalanceSheet: (startDate: Date, endDate: Date) => Promise<void>
  loadCurrentBalanceSheet: () => Promise<void>
  calculateForEmployee: (
    employeeId: string,
    month: number,
    year: number,
    includeBonus?: boolean,
    overtimeHours?: number
  ) => Promise<Omit<Payroll, 'id' | 'createdAt' | 'updatedAt'>>
  bulkApprove: (ids: string[], approvedBy: string) => Promise<void>
  bulkPay: (ids: string[], paidBy: string) => Promise<void>
  selectPayrolls: (ids: string[]) => void
  clearSelection: () => void
  clearError: () => void
  reset: () => void
}

const initialState = {
  payrolls: [],
  selectedPayroll: null,
  filters: {},
  statistics: null,
  balanceSheet: null,
  isLoading: false,
  error: null,
  selectedPayrolls: [],
}

export const usePayrollStore = create<PayrollState>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        loadPayrolls: async (filter) => {
          set({ isLoading: true, error: null })
          try {
            const payrolls = await getPayrolls(filter || get().filters)
            set({ payrolls, isLoading: false })
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        loadPayroll: async (id) => {
          set({ isLoading: true, error: null })
          try {
            const payroll = await getPayroll(id)
            if (payroll) {
              set({ selectedPayroll: payroll, isLoading: false })
            } else {
              set({ error: 'Зарплатная ведомость не найдена', isLoading: false })
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        addPayroll: async (data) => {
          set({ isLoading: true, error: null })
          try {
            const newPayroll = await createPayroll(data)
            set((state) => ({
              payrolls: [newPayroll, ...state.payrolls],
              isLoading: false,
            }))
            return newPayroll
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
            throw error
          }
        },

        editPayroll: async (id, data) => {
          set({ isLoading: true, error: null })
          try {
            const updatedPayroll = await updatePayroll(id, data)
            if (updatedPayroll) {
              set((state) => ({
                payrolls: state.payrolls.map((p) =>
                  p.id === id ? updatedPayroll : p
                ),
                selectedPayroll:
                  state.selectedPayroll?.id === id
                    ? updatedPayroll
                    : state.selectedPayroll,
                isLoading: false,
              }))
            } else {
              set({
                error: 'Не удалось обновить зарплатную ведомость',
                isLoading: false,
              })
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        approve: async (id, approvedBy) => {
          set({ isLoading: true, error: null })
          try {
            const approvedPayroll = await approvePayroll(id, approvedBy)
            if (approvedPayroll) {
              set((state) => ({
                payrolls: state.payrolls.map((p) =>
                  p.id === id ? approvedPayroll : p
                ),
                selectedPayroll:
                  state.selectedPayroll?.id === id
                    ? approvedPayroll
                    : state.selectedPayroll,
                isLoading: false,
              }))
            } else {
              set({
                error: 'Не удалось утвердить зарплатную ведомость',
                isLoading: false,
              })
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        markAsPaid: async (id, paidBy, paymentReference) => {
          set({ isLoading: true, error: null })
          try {
            const paidPayroll = await markPayrollAsPaid(id, paidBy, paymentReference)
            if (paidPayroll) {
              set((state) => ({
                payrolls: state.payrolls.map((p) =>
                  p.id === id ? paidPayroll : p
                ),
                selectedPayroll:
                  state.selectedPayroll?.id === id
                    ? paidPayroll
                    : state.selectedPayroll,
                isLoading: false,
              }))
            } else {
              set({
                error: 'Не удалось отметить зарплатную ведомость как оплаченную',
                isLoading: false,
              })
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        cancel: async (id) => {
          set({ isLoading: true, error: null })
          try {
            const success = await cancelPayroll(id)
            if (success) {
              set((state) => ({
                payrolls: state.payrolls.map((p) =>
                  p.id === id ? { ...p, status: 'cancelled' as const } : p
                ),
                isLoading: false,
              }))
            } else {
              set({
                error: 'Не удалось отменить зарплатную ведомость',
                isLoading: false,
              })
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        removePayroll: async (id) => {
          set({ isLoading: true, error: null })
          try {
            const success = await deletePayroll(id)
            if (success) {
              set((state) => ({
                payrolls: state.payrolls.filter((p) => p.id !== id),
                selectedPayroll:
                  state.selectedPayroll?.id === id ? null : state.selectedPayroll,
                isLoading: false,
              }))
            } else {
              set({
                error: 'Не удалось удалить зарплатную ведомость',
                isLoading: false,
              })
            }
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        generateForPeriod: async (month, year) => {
          set({ isLoading: true, error: null })
          try {
            const generatedPayrolls = await generatePayrollsForPeriod(month, year)
            set((state) => ({
              payrolls: [...generatedPayrolls, ...state.payrolls],
              isLoading: false,
            }))
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        setSelectedPayroll: (payroll) => {
          set({ selectedPayroll: payroll })
        },

        setFilters: (filters) => {
          set({ filters })
        },

        loadStatistics: async () => {
          set({ isLoading: true, error: null })
          try {
            const statistics = await getPayrollStatistics()
            set({ statistics, isLoading: false })
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        loadBalanceSheet: async (startDate, endDate) => {
          set({ isLoading: true, error: null })
          try {
            const balanceSheet = await getBalanceSheet(startDate, endDate)
            set({ balanceSheet, isLoading: false })
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        loadCurrentBalanceSheet: async () => {
          set({ isLoading: true, error: null })
          try {
            const balanceSheet = await getCurrentBalanceSheet()
            set({ balanceSheet, isLoading: false })
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        calculateForEmployee: async (
          employeeId,
          month,
          year,
          includeBonus = true,
          overtimeHours = 0
        ) => {
          try {
            const payrollData = await calculatePayrollForEmployee(
              employeeId,
              month,
              year,
              includeBonus,
              overtimeHours
            )
            return payrollData
          } catch (error) {
            set({ error: (error as Error).message })
            throw error
          }
        },

        bulkApprove: async (ids, approvedBy) => {
          set({ isLoading: true, error: null })
          try {
            const result = await bulkApprovePayrolls(ids, approvedBy)
            if (result.success > 0) {
              await get().loadPayrolls()
            }
            set({ isLoading: false, selectedPayrolls: [] })
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        bulkPay: async (ids, paidBy) => {
          set({ isLoading: true, error: null })
          try {
            const result = await bulkPayPayrolls(ids, paidBy)
            if (result.success > 0) {
              await get().loadPayrolls()
            }
            set({ isLoading: false, selectedPayrolls: [] })
          } catch (error) {
            set({ error: (error as Error).message, isLoading: false })
          }
        },

        selectPayrolls: (ids) => {
          set({ selectedPayrolls: ids })
        },

        clearSelection: () => {
          set({ selectedPayrolls: [] })
        },

        clearError: () => {
          set({ error: null })
        },

        reset: () => {
          set(initialState)
        },
      }),
      {
        name: 'payroll-storage',
        partialize: (state) => ({
          filters: state.filters,
        }),
      }
    )
  )
)