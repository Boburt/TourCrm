export * from "./users";
export * from "./clients";
export * from "./hotels";
export * from "./guides";
export * from "./representatives";
export * from "./tours";
export * from "./bookings";

import { mockUsers } from "./users";
import { mockClients } from "./clients";
import { mockHotels, mockRooms } from "./hotels";
import { mockGuides } from "./guides";
import { mockRepresentatives, mockInspections } from "./representatives";
import { mockTours } from "./tours";
import { mockBookings } from "./bookings";

export const mockData = {
  users: mockUsers,
  clients: mockClients,
  hotels: mockHotels,
  rooms: mockRooms,
  guides: mockGuides,
  representatives: mockRepresentatives,
  inspections: mockInspections,
  tours: mockTours,
  bookings: mockBookings,
};

export default mockData;