import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Representative,
  RepresentativeStatus,
  Inspection,
  InspectionStatus,
} from "../schemas/representative.schema";

interface RepresentativesState {
  representatives: Representative[];
  inspections: Inspection[];
  selectedRepresentative: Representative | null;
  selectedInspection: Inspection | null;
  isLoading: boolean;
  searchQuery: string;
  selectedStatus: RepresentativeStatus | "all";
  selectedInspectionStatus: InspectionStatus | "all";
  setRepresentatives: (representatives: Representative[]) => void;
  setInspections: (inspections: Inspection[]) => void;
  addRepresentative: (representative: Representative) => void;
  updateRepresentative: (representative: Representative) => void;
  deleteRepresentative: (id: string) => void;
  selectRepresentative: (representative: Representative | null) => void;
  addInspection: (inspection: Inspection) => void;
  updateInspection: (inspection: Inspection) => void;
  deleteInspection: (id: string) => void;
  selectInspection: (inspection: Inspection | null) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedStatus: (status: RepresentativeStatus | "all") => void;
  setSelectedInspectionStatus: (status: InspectionStatus | "all") => void;
  getFilteredRepresentatives: () => Representative[];
  getFilteredInspections: () => Inspection[];
}

export const useRepresentativesStore = create<RepresentativesState>()(
  persist(
    (set, get) => ({
      representatives: [],
      inspections: [],
      selectedRepresentative: null,
      selectedInspection: null,
      isLoading: false,
      searchQuery: "",
      selectedStatus: "all",
      selectedInspectionStatus: "all",

      setRepresentatives: (representatives) => set({ representatives }),

      setInspections: (inspections) => set({ inspections }),

      addRepresentative: (representative) =>
        set((state) => ({
          representatives: [...state.representatives, representative],
        })),

      updateRepresentative: (updatedRepresentative) =>
        set((state) => ({
          representatives: state.representatives.map((r) =>
            r.id === updatedRepresentative.id ? updatedRepresentative : r
          ),
          selectedRepresentative:
            state.selectedRepresentative?.id === updatedRepresentative.id
              ? updatedRepresentative
              : state.selectedRepresentative,
        })),

      deleteRepresentative: (id) =>
        set((state) => ({
          representatives: state.representatives.filter((r) => r.id !== id),
          selectedRepresentative:
            state.selectedRepresentative?.id === id
              ? null
              : state.selectedRepresentative,
        })),

      selectRepresentative: (representative) =>
        set({ selectedRepresentative: representative }),

      addInspection: (inspection) =>
        set((state) => ({ inspections: [...state.inspections, inspection] })),

      updateInspection: (updatedInspection) =>
        set((state) => ({
          inspections: state.inspections.map((i) =>
            i.id === updatedInspection.id ? updatedInspection : i
          ),
          selectedInspection:
            state.selectedInspection?.id === updatedInspection.id
              ? updatedInspection
              : state.selectedInspection,
        })),

      deleteInspection: (id) =>
        set((state) => ({
          inspections: state.inspections.filter((i) => i.id !== id),
          selectedInspection:
            state.selectedInspection?.id === id
              ? null
              : state.selectedInspection,
        })),

      selectInspection: (inspection) => set({ selectedInspection: inspection }),

      setLoading: (loading) => set({ isLoading: loading }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSelectedStatus: (status) => set({ selectedStatus: status }),

      setSelectedInspectionStatus: (status) =>
        set({ selectedInspectionStatus: status }),

      getFilteredRepresentatives: () => {
        const { representatives, searchQuery, selectedStatus } = get();
        let filtered = representatives;

        if (selectedStatus !== "all") {
          filtered = filtered.filter((r) => r.status === selectedStatus);
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (r) =>
              r.firstName.toLowerCase().includes(query) ||
              r.lastName.toLowerCase().includes(query) ||
              r.email.toLowerCase().includes(query) ||
              r.phone.includes(query)
          );
        }

        return filtered;
      },

      getFilteredInspections: () => {
        const { inspections, searchQuery, selectedInspectionStatus } = get();
        let filtered = inspections;

        if (selectedInspectionStatus !== "all") {
          filtered = filtered.filter(
            (i) => i.status === selectedInspectionStatus
          );
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (i) =>
              i.notes?.toLowerCase().includes(query) ||
              i.id.toLowerCase().includes(query)
          );
        }

        return filtered;
      },
    }),
    {
      name: "tour-crm-representatives",
    }
  )
);
