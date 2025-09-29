import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Hotel,
  HotelCategory,
  HotelStatus,
  Room,
} from "../schemas/hotel.schema";

interface HotelsState {
  hotels: Hotel[];
  rooms: Room[];
  selectedHotel: Hotel | null;
  isLoading: boolean;
  searchQuery: string;
  selectedCategory: HotelCategory | "all";
  selectedStatus: HotelStatus | "all";
  setHotels: (hotels: Hotel[]) => void;
  addHotel: (hotel: Hotel) => void;
  updateHotel: (hotel: Hotel) => void;
  deleteHotel: (id: string) => void;
  selectHotel: (hotel: Hotel | null) => void;
  setRooms: (rooms: Room[]) => void;
  addRoom: (room: Room) => void;
  updateRoom: (room: Room) => void;
  deleteRoom: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: HotelCategory | "all") => void;
  setSelectedStatus: (status: HotelStatus | "all") => void;
  getFilteredHotels: () => Hotel[];
  getRoomsByHotel: (hotelId: string) => Room[];
}

export const useHotelsStore = create<HotelsState>()(
  persist(
    (set, get) => ({
      hotels: [],
      rooms: [],
      selectedHotel: null,
      isLoading: false,
      searchQuery: "",
      selectedCategory: "all",
      selectedStatus: "all",

      setHotels: (hotels) => set({ hotels }),

      addHotel: (hotel) =>
        set((state) => ({ hotels: [...state.hotels, hotel] })),

      updateHotel: (updatedHotel) =>
        set((state) => ({
          hotels: state.hotels.map((h) =>
            h.id === updatedHotel.id ? updatedHotel : h
          ),
          selectedHotel:
            state.selectedHotel?.id === updatedHotel.id
              ? updatedHotel
              : state.selectedHotel,
        })),

      deleteHotel: (id) =>
        set((state) => ({
          hotels: state.hotels.filter((h) => h.id !== id),
          selectedHotel:
            state.selectedHotel?.id === id ? null : state.selectedHotel,
        })),

      selectHotel: (hotel) => set({ selectedHotel: hotel }),

      setRooms: (rooms) => set({ rooms }),

      addRoom: (room) => set((state) => ({ rooms: [...state.rooms, room] })),

      updateRoom: (updatedRoom) =>
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id === updatedRoom.id ? updatedRoom : r
          ),
        })),

      deleteRoom: (id) =>
        set((state) => ({
          rooms: state.rooms.filter((r) => r.id !== id),
        })),

      setLoading: (loading) => set({ isLoading: loading }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSelectedCategory: (category) => set({ selectedCategory: category }),

      setSelectedStatus: (status) => set({ selectedStatus: status }),

      getFilteredHotels: () => {
        const { hotels, searchQuery, selectedCategory, selectedStatus } = get();
        let filtered = hotels;

        if (selectedCategory !== "all") {
          filtered = filtered.filter((h) => h.category === selectedCategory);
        }

        if (selectedStatus !== "all") {
          filtered = filtered.filter((h) => h.status === selectedStatus);
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (h) =>
              h.name.toLowerCase().includes(query) ||
              h.address.city.toLowerCase().includes(query) ||
              h.address.country.toLowerCase().includes(query)
          );
        }

        return filtered;
      },

      getRoomsByHotel: (hotelId: string) => {
        const { rooms } = get();
        return rooms.filter((r) => r.hotelId === hotelId);
      },
    }),
    {
      name: "tour-crm-hotels",
    }
  )
);
