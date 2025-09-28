import { faker } from "../faker";
import {
  Hotel,
  HotelCategory,
  HotelStatus,
  HotelAmenity,
  HotelContact,
  HotelAddress,
  Room,
  RoomType,
  RoomStatus,
} from "../schemas/hotel.schema";
import { mockUsers } from "./users";

const categories: HotelCategory[] = ["luxury", "upscale", "midscale", "economy", "budget"];
const statuses: HotelStatus[] = ["active", "inactive", "under_renovation"];
const amenities: HotelAmenity[] = [
  "wifi", "parking", "pool", "gym", "spa", "restaurant", "bar",
  "room_service", "concierge", "laundry", "business_center",
  "conference_room", "airport_shuttle", "pet_friendly"
];
const rentalTypes = ["full_hotel", "block_booking", "individual_rooms"] as const;

const roomTypes: RoomType[] = [
  "single", "double", "twin", "triple", "suite", "family", "deluxe", "presidential"
];
const roomStatuses: RoomStatus[] = ["available", "occupied", "maintenance", "reserved"];

const cities = [
  { name: "Tashkent", country: "Uzbekistan", lat: 41.2995, lng: 69.2401 },
  { name: "Samarkand", country: "Uzbekistan", lat: 39.6542, lng: 66.9597 },
  { name: "Bukhara", country: "Uzbekistan", lat: 39.7747, lng: 64.4286 },
  { name: "Khiva", country: "Uzbekistan", lat: 41.3775, lng: 60.3641 },
  { name: "Dubai", country: "UAE", lat: 25.2048, lng: 55.2708 },
  { name: "Istanbul", country: "Turkey", lat: 41.0082, lng: 28.9784 },
];

function generateHotelAddress(): HotelAddress {
  const city = faker.helpers.arrayElement(cities);
  return {
    street: faker.location.streetAddress(true),
    city: city.name,
    region: faker.location.state(),
    country: city.country,
    postalCode: faker.location.zipCode(),
    coordinates: {
      lat: city.lat + faker.number.float({ min: -0.1, max: 0.1, fractionDigits: 4 }),
      lng: city.lng + faker.number.float({ min: -0.1, max: 0.1, fractionDigits: 4 }),
    },
  };
}

function generateHotelContact(): HotelContact {
  return {
    phone: faker.phone.number(),
    email: faker.internet.email(),
    website: faker.internet.url(),
    manager: faker.person.fullName(),
    emergencyPhone: faker.phone.number(),
  };
}

export function generateHotel(representativeIds?: string[]): Hotel {
  const createdAt = faker.date.past({ years: 2 });
  const category = faker.helpers.arrayElement(categories);
  const totalRooms = faker.number.int({ min: 20, max: 200 });
  const availableRooms = faker.number.int({ min: 0, max: totalRooms });

  return {
    id: faker.string.uuid(),
    name: faker.company.name() + " Hotel",
    description: faker.lorem.paragraphs(2),
    category,
    stars: faker.number.int({ min: 3, max: 5 }),
    status: faker.helpers.weightedArrayElement([
      { value: "active" as const, weight: 8 },
      { value: "inactive" as const, weight: 1 },
      { value: "under_renovation" as const, weight: 1 },
    ]),
    address: generateHotelAddress(),
    contact: generateHotelContact(),
    amenities: faker.helpers.arrayElements(amenities, faker.number.int({ min: 4, max: 10 })),
    photos: Array.from({ length: faker.number.int({ min: 3, max: 8 }) }, () =>
      faker.image.urlLoremFlickr({ category: "hotel", width: 1200, height: 800 })
    ),
    totalRooms,
    availableRooms,
    rentalType: faker.helpers.arrayElement(rentalTypes),
    checkInTime: "14:00",
    checkOutTime: "12:00",
    cancellationPolicy: faker.lorem.paragraph(),
    paymentTerms: faker.lorem.sentence(),
    notes: faker.datatype.boolean() ? faker.lorem.paragraph() : undefined,
    assignedRepresentative: representativeIds && representativeIds.length > 0
      ? faker.helpers.arrayElement(representativeIds)
      : undefined,
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateRoom(hotelId: string): Room {
  const createdAt = faker.date.past({ years: 1 });
  const type = faker.helpers.arrayElement(roomTypes);

  const capacity = type === "single" ? 1
    : type === "double" || type === "twin" ? 2
    : type === "triple" ? 3
    : type === "family" ? 4
    : type === "suite" || type === "deluxe" ? 3
    : 4;

  const beds = type === "single"
    ? { single: 1, double: 0, kingSize: 0 }
    : type === "double"
    ? { single: 0, double: 1, kingSize: 0 }
    : type === "twin"
    ? { single: 2, double: 0, kingSize: 0 }
    : type === "suite" || type === "presidential"
    ? { single: 0, double: 0, kingSize: 1 }
    : { single: 0, double: 1, kingSize: 0 };

  const priceMultiplier = type === "presidential" ? 5
    : type === "suite" || type === "deluxe" ? 3
    : type === "family" ? 2
    : 1;

  return {
    id: faker.string.uuid(),
    hotelId,
    roomNumber: faker.number.int({ min: 101, max: 999 }).toString(),
    type,
    description: faker.lorem.sentence(),
    floor: faker.number.int({ min: 1, max: 15 }),
    capacity,
    size: faker.number.int({ min: 20, max: 100 }),
    beds,
    amenities: faker.helpers.arrayElements(
      ["TV", "Air Conditioning", "Mini Bar", "Safe", "Balcony", "Sea View", "City View"],
      faker.number.int({ min: 2, max: 5 })
    ),
    photos: Array.from({ length: faker.number.int({ min: 2, max: 5 }) }, () =>
      faker.image.urlLoremFlickr({ category: "room", width: 800, height: 600 })
    ),
    pricePerNight: faker.number.int({ min: 50, max: 200 }) * priceMultiplier,
    status: faker.helpers.weightedArrayElement([
      { value: "available" as const, weight: 6 },
      { value: "occupied" as const, weight: 3 },
      { value: "reserved" as const, weight: 2 },
      { value: "maintenance" as const, weight: 1 },
    ]),
    rentalPeriods: [],
    lastInspection: faker.date.recent({ days: 30 }),
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateHotels(count: number = 15): Hotel[] {
  const representativeUsers = mockUsers.filter(u => u.role === "representative");
  const representativeIds = representativeUsers.map(u => u.id);

  const hotels: Hotel[] = [];

  for (let i = 0; i < count; i++) {
    hotels.push(generateHotel(representativeIds));
  }

  return hotels;
}

export function generateRoomsForHotels(hotels: Hotel[]): Room[] {
  const rooms: Room[] = [];

  hotels.forEach(hotel => {
    const roomCount = faker.number.int({ min: 10, max: 30 });
    for (let i = 0; i < roomCount; i++) {
      rooms.push(generateRoom(hotel.id));
    }
  });

  return rooms;
}

export const mockHotels = generateHotels();
export const mockRooms = generateRoomsForHotels(mockHotels);