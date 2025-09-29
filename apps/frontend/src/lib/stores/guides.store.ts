import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Guide, GuideStatus } from "../schemas/guide.schema";

interface GuidesState {
  guides: Guide[];
  selectedGuide: Guide | null;
  isLoading: boolean;
  searchQuery: string;
  selectedStatus: GuideStatus | "all";
  setGuides: (guides: Guide[]) => void;
  addGuide: (guide: Guide) => void;
  updateGuide: (guide: Guide) => void;
  deleteGuide: (id: string) => void;
  selectGuide: (guide: Guide | null) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedStatus: (status: GuideStatus | "all") => void;
  getFilteredGuides: () => Guide[];
}

export const useGuidesStore = create<GuidesState>()(
  persist(
    (set, get) => ({
      guides: [],
      selectedGuide: null,
      isLoading: false,
      searchQuery: "",
      selectedStatus: "all",

      setGuides: (guides) => set({ guides }),

      addGuide: (guide) =>
        set((state) => ({ guides: [...state.guides, guide] })),

      updateGuide: (updatedGuide) =>
        set((state) => ({
          guides: state.guides.map((g) =>
            g.id === updatedGuide.id ? updatedGuide : g
          ),
          selectedGuide:
            state.selectedGuide?.id === updatedGuide.id
              ? updatedGuide
              : state.selectedGuide,
        })),

      deleteGuide: (id) =>
        set((state) => ({
          guides: state.guides.filter((g) => g.id !== id),
          selectedGuide:
            state.selectedGuide?.id === id ? null : state.selectedGuide,
        })),

      selectGuide: (guide) => set({ selectedGuide: guide }),

      setLoading: (loading) => set({ isLoading: loading }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSelectedStatus: (status) => set({ selectedStatus: status }),

      getFilteredGuides: () => {
        const { guides, searchQuery, selectedStatus } = get();
        let filtered = guides;

        if (selectedStatus !== "all") {
          filtered = filtered.filter((g) => g.status === selectedStatus);
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (g) =>
              g.firstName.toLowerCase().includes(query) ||
              g.lastName.toLowerCase().includes(query) ||
              g.email.toLowerCase().includes(query) ||
              g.phone.includes(query) ||
              g.languages.some((lang) => lang.toLowerCase().includes(query))
          );
        }

        return filtered;
      },
    }),
    {
      name: "tour-crm-guides",
    }
  )
);
