import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Expense,
  ExpenseCategory,
  ExpenseStatus,
} from "../schemas/expense.schema";

interface ExpensesState {
  expenses: Expense[];
  selectedExpense: Expense | null;
  isLoading: boolean;
  searchQuery: string;
  selectedCategory: ExpenseCategory | "all";
  selectedStatus: ExpenseStatus | "all";
  dateRange: { from: Date | null; to: Date | null };
  setExpenses: (expenses: Expense[]) => void;
  addExpense: (expense: Expense) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  selectExpense: (expense: Expense | null) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: ExpenseCategory | "all") => void;
  setSelectedStatus: (status: ExpenseStatus | "all") => void;
  setDateRange: (range: { from: Date | null; to: Date | null }) => void;
  getFilteredExpenses: () => Expense[];
  getTotalAmount: () => number;
  getAmountByStatus: (status: ExpenseStatus) => number;
  getAmountByCategory: (category: ExpenseCategory) => number;
}

export const useExpensesStore = create<ExpensesState>()(
  persist(
    (set, get) => ({
      expenses: [],
      selectedExpense: null,
      isLoading: false,
      searchQuery: "",
      selectedCategory: "all",
      selectedStatus: "all",
      dateRange: { from: null, to: null },

      setExpenses: (expenses) => set({ expenses }),

      addExpense: (expense) =>
        set((state) => ({
          expenses: [expense, ...state.expenses].sort(
            (a, b) => b.date.getTime() - a.date.getTime()
          ),
        })),

      updateExpense: (updatedExpense) =>
        set((state) => ({
          expenses: state.expenses
            .map((e) => (e.id === updatedExpense.id ? updatedExpense : e))
            .sort((a, b) => b.date.getTime() - a.date.getTime()),
          selectedExpense:
            state.selectedExpense?.id === updatedExpense.id
              ? updatedExpense
              : state.selectedExpense,
        })),

      deleteExpense: (id) =>
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
          selectedExpense:
            state.selectedExpense?.id === id ? null : state.selectedExpense,
        })),

      selectExpense: (expense) => set({ selectedExpense: expense }),

      setLoading: (loading) => set({ isLoading: loading }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSelectedCategory: (category) => set({ selectedCategory: category }),

      setSelectedStatus: (status) => set({ selectedStatus: status }),

      setDateRange: (range) => set({ dateRange: range }),

      getFilteredExpenses: () => {
        const {
          expenses,
          searchQuery,
          selectedCategory,
          selectedStatus,
          dateRange,
        } = get();
        let filtered = expenses;

        if (selectedCategory !== "all") {
          filtered = filtered.filter((e) => e.category === selectedCategory);
        }

        if (selectedStatus !== "all") {
          filtered = filtered.filter((e) => e.status === selectedStatus);
        }

        if (dateRange.from) {
          filtered = filtered.filter(
            (e) => new Date(e.date) >= dateRange.from!
          );
        }

        if (dateRange.to) {
          filtered = filtered.filter((e) => new Date(e.date) <= dateRange.to!);
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (e) =>
              e.description.toLowerCase().includes(query) ||
              e.vendor?.toLowerCase().includes(query) ||
              e.reference?.toLowerCase().includes(query)
          );
        }

        return filtered;
      },

      getTotalAmount: () => {
        const { expenses } = get();
        return expenses
          .filter((e) => e.status === "paid")
          .reduce((sum, e) => sum + e.amount, 0);
      },

      getAmountByStatus: (status: ExpenseStatus) => {
        const { expenses } = get();
        return expenses
          .filter((e) => e.status === status)
          .reduce((sum, e) => sum + e.amount, 0);
      },

      getAmountByCategory: (category: ExpenseCategory) => {
        const { expenses } = get();
        return expenses
          .filter((e) => e.category === category && e.status === "paid")
          .reduce((sum, e) => sum + e.amount, 0);
      },
    }),
    {
      name: "tour-crm-expenses",
    }
  )
);
