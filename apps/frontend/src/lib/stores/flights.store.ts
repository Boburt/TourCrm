import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Flight,
  FlightStatus,
} from "../schemas/flight.schema";

interface FlightsState {
  flights: Flight[];
  selectedFlight: Flight | null;
  isLoading: boolean;
  searchQuery: string;
  selectedStatus: FlightStatus | "all";
  setFlights: (flights: Flight[]) => void;
  addFlight: (flight: Flight) => void;
  updateFlight: (flight: Flight) => void;
  deleteFlight: (id: string) => void;
  selectFlight: (flight: Flight | null) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedStatus: (status: FlightStatus | "all") => void;
  getFilteredFlights: () => Flight[];
  bookSeats: (flightId: string, seats: number) => void;
}

export const useFlightsStore = create<FlightsState>()(
  persist(
    (set, get) => ({
      flights: [],
      selectedFlight: null,
      isLoading: false,
      searchQuery: "",
      selectedStatus: "all",

      setFlights: (flights) => set({ flights }),

      addFlight: (flight) =>
        set((state) => ({ flights: [...state.flights, flight] })),

      updateFlight: (updatedFlight) =>
        set((state) => ({
          flights: state.flights.map((f) =>
            f.id === updatedFlight.id ? updatedFlight : f
          ),
          selectedFlight:
            state.selectedFlight?.id === updatedFlight.id
              ? updatedFlight
              : state.selectedFlight,
        })),

      deleteFlight: (id) =>
        set((state) => ({
          flights: state.flights.filter((f) => f.id !== id),
          selectedFlight:
            state.selectedFlight?.id === id ? null : state.selectedFlight,
        })),

      selectFlight: (flight) => set({ selectedFlight: flight }),

      setLoading: (loading) => set({ isLoading: loading }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSelectedStatus: (status) => set({ selectedStatus: status }),

      getFilteredFlights: () => {
        const { flights, searchQuery, selectedStatus } = get();
        let filtered = flights;

        if (selectedStatus !== "all") {
          filtered = filtered.filter((f) => f.status === selectedStatus);
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (f) =>
              f.flightNumber.toLowerCase().includes(query) ||
              f.airline.toLowerCase().includes(query) ||
              f.origin.toLowerCase().includes(query) ||
              f.destination.toLowerCase().includes(query)
          );
        }

        return filtered;
      },

      bookSeats: (flightId: string, seats: number) =>
        set((state) => ({
          flights: state.flights.map((f) =>
            f.id === flightId
              ? { ...f, availableSeats: Math.max(0, f.availableSeats - seats) }
              : f
          ),
        })),
    }),
    {
      name: "tour-crm-flights",
    }
  )
);