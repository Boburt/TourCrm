import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TourPackage, PackageStatus } from "../schemas/package.schema";

interface PackagesState {
  packages: TourPackage[];
  selectedPackage: TourPackage | null;
  isLoading: boolean;
  searchQuery: string;
  selectedStatus: PackageStatus | "all";
  setPackages: (packages: TourPackage[]) => void;
  addPackage: (pkg: TourPackage) => void;
  updatePackage: (pkg: TourPackage) => void;
  deletePackage: (id: string) => void;
  selectPackage: (pkg: TourPackage | null) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedStatus: (status: PackageStatus | "all") => void;
  getFilteredPackages: () => TourPackage[];
}

export const usePackagesStore = create<PackagesState>()(
  persist(
    (set, get) => ({
      packages: [],
      selectedPackage: null,
      isLoading: false,
      searchQuery: "",
      selectedStatus: "all",

      setPackages: (packages) => set({ packages }),

      addPackage: (pkg) =>
        set((state) => ({ packages: [...state.packages, pkg] })),

      updatePackage: (updatedPackage) =>
        set((state) => ({
          packages: state.packages.map((p) =>
            p.id === updatedPackage.id ? updatedPackage : p
          ),
          selectedPackage:
            state.selectedPackage?.id === updatedPackage.id
              ? updatedPackage
              : state.selectedPackage,
        })),

      deletePackage: (id) =>
        set((state) => ({
          packages: state.packages.filter((p) => p.id !== id),
          selectedPackage:
            state.selectedPackage?.id === id ? null : state.selectedPackage,
        })),

      selectPackage: (pkg) => set({ selectedPackage: pkg }),

      setLoading: (loading) => set({ isLoading: loading }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSelectedStatus: (status) => set({ selectedStatus: status }),

      getFilteredPackages: () => {
        const { packages, searchQuery, selectedStatus } = get();
        let filtered = packages;

        if (selectedStatus !== "all") {
          filtered = filtered.filter((p) => p.status === selectedStatus);
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.name.toLowerCase().includes(query) ||
              p.description?.toLowerCase().includes(query) ||
              p.destination.toLowerCase().includes(query) ||
              p.tags.some((tag) => tag.toLowerCase().includes(query))
          );
        }

        return filtered;
      },
    }),
    {
      name: "tour-crm-packages",
    }
  )
);