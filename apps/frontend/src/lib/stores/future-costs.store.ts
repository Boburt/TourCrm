import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { FutureCost, CashFlow, FinancialKPI, ExpenseForecast } from '../schemas/future-cost.schema'

interface FutureCostsState {
  futureCosts: FutureCost[]
  cashFlow: CashFlow[]
  financialKPIs: FinancialKPI | null
  expenseForecasts: ExpenseForecast[]
  isLoading: boolean
  error: string | null

  setFutureCosts: (costs: FutureCost[]) => void
  addFutureCost: (cost: FutureCost) => void
  updateFutureCost: (id: string, cost: Partial<FutureCost>) => void
  removeFutureCost: (id: string) => void

  setCashFlow: (cashFlow: CashFlow[]) => void
  setFinancialKPIs: (kpis: FinancialKPI) => void
  setExpenseForecasts: (forecasts: ExpenseForecast[]) => void

  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useFutureCostsStore = create<FutureCostsState>()(
  devtools(
    (set) => ({
      futureCosts: [],
      cashFlow: [],
      financialKPIs: null,
      expenseForecasts: [],
      isLoading: false,
      error: null,

      setFutureCosts: (costs) => set({ futureCosts: costs }),

      addFutureCost: (cost) =>
        set((state) => ({
          futureCosts: [cost, ...state.futureCosts]
        })),

      updateFutureCost: (id, updatedCost) =>
        set((state) => ({
          futureCosts: state.futureCosts.map((cost) =>
            cost.id === id ? { ...cost, ...updatedCost } : cost
          )
        })),

      removeFutureCost: (id) =>
        set((state) => ({
          futureCosts: state.futureCosts.filter((cost) => cost.id !== id)
        })),

      setCashFlow: (cashFlow) => set({ cashFlow }),
      setFinancialKPIs: (kpis) => set({ financialKPIs: kpis }),
      setExpenseForecasts: (forecasts) => set({ expenseForecasts: forecasts }),

      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error })
    }),
    {
      name: 'future-costs-storage'
    }
  )
)