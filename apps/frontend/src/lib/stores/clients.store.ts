import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Client, ClientSegment } from "../schemas/client.schema";

interface ClientsState {
  clients: Client[];
  selectedClient: Client | null;
  isLoading: boolean;
  searchQuery: string;
  selectedSegment: ClientSegment | "all";
  setClients: (clients: Client[]) => void;
  addClient: (client: Client) => void;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;
  selectClient: (client: Client | null) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedSegment: (segment: ClientSegment | "all") => void;
  getFilteredClients: () => Client[];
}

export const useClientsStore = create<ClientsState>()(
  persist(
    (set, get) => ({
      clients: [],
      selectedClient: null,
      isLoading: false,
      searchQuery: "",
      selectedSegment: "all",

      setClients: (clients) => set({ clients }),

      addClient: (client) =>
        set((state) => ({ clients: [...state.clients, client] })),

      updateClient: (updatedClient) =>
        set((state) => ({
          clients: state.clients.map((c) =>
            c.id === updatedClient.id ? updatedClient : c
          ),
          selectedClient:
            state.selectedClient?.id === updatedClient.id
              ? updatedClient
              : state.selectedClient,
        })),

      deleteClient: (id) =>
        set((state) => ({
          clients: state.clients.filter((c) => c.id !== id),
          selectedClient:
            state.selectedClient?.id === id ? null : state.selectedClient,
        })),

      selectClient: (client) => set({ selectedClient: client }),

      setLoading: (loading) => set({ isLoading: loading }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSelectedSegment: (segment) => set({ selectedSegment: segment }),

      getFilteredClients: () => {
        const { clients, searchQuery, selectedSegment } = get();
        let filtered = clients;

        if (selectedSegment !== "all") {
          filtered = filtered.filter((c) => c.segment === selectedSegment);
        }

        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (c) =>
              c.firstName.toLowerCase().includes(query) ||
              c.lastName.toLowerCase().includes(query) ||
              c.email.toLowerCase().includes(query) ||
              c.phone.includes(query)
          );
        }

        return filtered;
      },
    }),
    {
      name: "tour-crm-clients",
    }
  )
);
