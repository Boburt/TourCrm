import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole =
  | "Admin"
  | "Agent"
  | "Manager"
  | "Representative"
  | "Guide"
  | "Finance";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
}

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => void;
  checkAuth: () => boolean;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      isLoading: false,

      login: (user) =>
        set({
          currentUser: user,
          isAuthenticated: true,
          isLoading: false,
        }),

      logout: () =>
        set({
          currentUser: null,
          isAuthenticated: false,
          isLoading: false,
        }),

      checkAuth: () => {
        const { currentUser } = get();
        return currentUser !== null;
      },

      updateUser: (userData) =>
        set((state) => ({
          currentUser: state.currentUser
            ? { ...state.currentUser, ...userData }
            : null,
        })),
    }),
    {
      name: "tour-crm-auth",
    }
  )
);
