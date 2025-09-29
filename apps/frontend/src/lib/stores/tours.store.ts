import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Tour, TourStatus } from "../schemas/tour.schema";

interface ToursState {
  tours: Tour[];
  selectedTour: Tour | null;
  isLoading: boolean;
  searchQuery: string;
  selectedStatus: TourStatus | "all";
  setTours: (tours: Tour[]) => void;
  addTour: (tour: Tour) => void;
  updateTour: (tour: Tour) => void;
  deleteTour: (id: string) => void;
  selectTour: (tour: Tour | null) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedStatus: (status: TourStatus | "all") => void;
  getFilteredTours: () => Tour[];
}

export const useToursStore = create<ToursState>()(
  persist(
    (set, get) => ({
      tours: [],
      selectedTour: null,
      isLoading: false,
      searchQuery: "",
      selectedStatus: "all",

      setTours: (tours) => set({ tours }),

      addTour: (tour) => set((state) => ({ tours: [...state.tours, tour] })),

      updateTour: (updatedTour) =>
        set((state) => ({
          tours: state.tours.map((t) =>
            t.id === updatedTour.id ? updatedTour : t
          ),
          selectedTour:
            state.selectedTour?.id === updatedTour.id
              ? updatedTour
              : state.selectedTour,
        })),

      deleteTour: (id) =>
        set((state) => ({
          tours: state.tours.filter((t) => t.id !== id),
          selectedTour:
            state.selectedTour?.id === id ? null : state.selectedTour,
        })),

      selectTour: (tour) => set({ selectedTour: tour }),

      setLoading: (loading) => set({ isLoading: loading }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSelectedStatus: (status) => set({ selectedStatus: status }),

      getFilteredTours: () => {
        const { tours, searchQuery, selectedStatus } = get();
        let filtered = tours;

        if (selectedStatus !== "all") {
          filtered = filtered.filter((t) => t.status === selectedStatus);
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (t) =>
              t.name.toLowerCase().includes(query) ||
              t.description?.toLowerCase().includes(query) ||
              t.meetingPoint.toLowerCase().includes(query)
          );
        }

        return filtered;
      },
    }),
    {
      name: "tour-crm-tours",
    }
  )
);
