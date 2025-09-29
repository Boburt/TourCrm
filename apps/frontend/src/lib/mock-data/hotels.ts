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
  RoomConfiguration,
} from "../schemas/hotel.schema";
import { mockUsers } from "./users";

const categories: HotelCategory[] = [
  "luxury",
  "upscale",
  "midscale",
  "economy",
  "budget",
];
const statuses: HotelStatus[] = ["active", "inactive", "under_renovation"];
const amenities: HotelAmenity[] = [
  "wifi",
  "parking",
  "pool",
  "gym",
  "spa",
  "restaurant",
  "bar",
  "room_service",
  "concierge",
  "laundry",
  "business_center",
  "conference_room",
  "airport_shuttle",
  "pet_friendly",
];
const rentalTypes = [
  "full_hotel",
  "block_booking",
  "individual_rooms",
] as const;

const roomTypes: RoomType[] = [
  "single",
  "double",
  "twin",
  "triple",
  "suite",
  "family",
  "deluxe",
  "presidential",
];
const roomStatuses: RoomStatus[] = [
  "available",
  "occupied",
  "maintenance",
  "reserved",
];

const cities = [
  { name: "Mecca", country: "Saudi Arabia", lat: 21.4225, lng: 39.8262, distanceFromHaram: "Near Haram" },
  { name: "Mecca", country: "Saudi Arabia", lat: 21.4190, lng: 39.8250, distanceFromHaram: "500m from Haram" },
  { name: "Mecca", country: "Saudi Arabia", lat: 21.4150, lng: 39.8200, distanceFromHaram: "1km from Haram" },
  { name: "Mecca", country: "Saudi Arabia", lat: 21.4100, lng: 39.8150, distanceFromHaram: "2km from Haram" },
  { name: "Medina", country: "Saudi Arabia", lat: 24.4672, lng: 39.6024, distanceFromHaram: "Near Masjid Nabawi" },
  { name: "Medina", country: "Saudi Arabia", lat: 24.4650, lng: 39.6000, distanceFromHaram: "500m from Masjid Nabawi" },
  { name: "Medina", country: "Saudi Arabia", lat: 24.4600, lng: 39.5950, distanceFromHaram: "1km from Masjid Nabawi" },
];

const hotelNames = [
  // Mecca Hotels
  "Makkah Clock Royal Tower",
  "Hilton Makkah Convention",
  "Swissôtel Al Maqam Makkah",
  "Pullman ZamZam Makkah",
  "Conrad Makkah",
  "Makkah Millennium Hotel",
  "Dar Al Ghufran Hotel",
  "Anjum Hotel Makkah",
  "Elaf Grand Al Masa Hotel",
  "Al Safwah Royale Orchid Hotel",
  // Medina Hotels
  "The Oberoi Madinah",
  "Dar Al Taqwa Hotel",
  "Anwar Al Madinah Mövenpick Hotel",
  "Crowne Plaza Madinah",
  "Millennium Al Aqeeq Hotel",
  "Shaza Al Madina",
  "Al Haram Hotel",
  "Elaf Taiba Hotel",
];

function generateHotelAddress(): HotelAddress & { distanceFromHaram?: string } {
  const city = faker.helpers.arrayElement(cities);
  return {
    street: faker.location.streetAddress(true),
    city: city.name,
    region: city.name === "Mecca" ? "Makkah Province" : "Medina Province",
    country: city.country,
    postalCode: faker.location.zipCode(),
    coordinates: {
      lat:
        city.lat +
        faker.number.float({ min: -0.01, max: 0.01, fractionDigits: 4 }),
      lng:
        city.lng +
        faker.number.float({ min: -0.01, max: 0.01, fractionDigits: 4 }),
    },
    distanceFromHaram: city.distanceFromHaram,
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

function generateRoomConfigurations(): RoomConfiguration[] {
  const configurations: RoomConfiguration[] = [];

  // Add 2-bed rooms configuration
  configurations.push({
    bedCount: 2,
    roomCount: faker.number.int({ min: 10, max: 50 }),
    roomType: "double",
    pricePerNight: faker.number.int({ min: 100, max: 200 }),
  });

  // Add 3-bed rooms configuration
  configurations.push({
    bedCount: 3,
    roomCount: faker.number.int({ min: 5, max: 30 }),
    roomType: "triple",
    pricePerNight: faker.number.int({ min: 150, max: 250 }),
  });

  // Add 4-bed rooms configuration
  configurations.push({
    bedCount: 4,
    roomCount: faker.number.int({ min: 5, max: 25 }),
    roomType: "family",
    pricePerNight: faker.number.int({ min: 200, max: 350 }),
  });

  // Sometimes add 5-bed or 6-bed configurations
  if (faker.datatype.boolean({ probability: 0.4 })) {
    configurations.push({
      bedCount: 5,
      roomCount: faker.number.int({ min: 2, max: 10 }),
      roomType: "family",
      pricePerNight: faker.number.int({ min: 250, max: 400 }),
    });
  }

  if (faker.datatype.boolean({ probability: 0.2 })) {
    configurations.push({
      bedCount: 6,
      roomCount: faker.number.int({ min: 1, max: 5 }),
      roomType: "family",
      pricePerNight: faker.number.int({ min: 300, max: 500 }),
    });
  }

  return configurations;
}

export function generateHotel(representativeIds?: string[]): Hotel {
  const createdAt = faker.date.past({ years: 2 });
  const category = faker.helpers.arrayElement(categories);
  const roomConfigurations = generateRoomConfigurations();
  const totalRooms = roomConfigurations.reduce((sum, config) => sum + config.roomCount, 0);
  const availableRooms = faker.number.int({ min: 0, max: totalRooms });
  const hotelAddress = generateHotelAddress();

  // Select appropriate hotel name based on city
  const hotelName = hotelAddress.city === "Mecca"
    ? faker.helpers.arrayElement(hotelNames.slice(0, 10))
    : faker.helpers.arrayElement(hotelNames.slice(10));

  return {
    id: faker.string.uuid(),
    name: hotelName,
    description: `Premium Umrah accommodation ${(hotelAddress as any).distanceFromHaram}. ${faker.lorem.paragraph()}`,
    category,
    stars: faker.number.int({ min: 3, max: 5 }),
    status: faker.helpers.weightedArrayElement([
      { value: "active" as const, weight: 8 },
      { value: "inactive" as const, weight: 1 },
      { value: "under_renovation" as const, weight: 1 },
    ]),
    address: hotelAddress,
    contact: generateHotelContact(),
    amenities: faker.helpers.arrayElements(
      [...amenities, "wifi", "parking", "restaurant", "laundry", "airport_shuttle"],
      faker.number.int({ min: 6, max: 12 })
    ),
    photos: Array.from({ length: faker.number.int({ min: 3, max: 8 }) }, () =>
      faker.image.urlLoremFlickr({
        category: "hotel",
        width: 1200,
        height: 800,
      })
    ),
    totalRooms,
    availableRooms,
    roomConfigurations,
    rentalType: faker.helpers.arrayElement(rentalTypes),
    checkInTime: "15:00",
    checkOutTime: "11:00",
    cancellationPolicy: "Non-refundable during Hajj and Umrah seasons. 48 hours notice required for other periods.",
    paymentTerms: "Full payment required upon booking. Special Umrah package rates available.",
    notes: faker.datatype.boolean() ? faker.lorem.paragraph() : undefined,
    assignedRepresentative:
      representativeIds && representativeIds.length > 0
        ? faker.helpers.arrayElement(representativeIds)
        : undefined,
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

function generateRentalPeriod(pricePerNight: number) {
  const startDate = faker.date.between({
    from: new Date(),
    to: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
  });
  const duration = faker.number.int({ min: 1, max: 14 });
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + duration);

  const totalPrice = pricePerNight * duration;

  return {
    id: faker.string.uuid(),
    startDate,
    endDate,
    pricePerNight,
    totalPrice,
    status: faker.helpers.weightedArrayElement([
      { value: "reserved" as const, weight: 3 },
      { value: "confirmed" as const, weight: 5 },
      { value: "completed" as const, weight: 1 },
      { value: "cancelled" as const, weight: 1 },
    ]),
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
  };
}

export function generateRoom(hotelId: string): Room {
  const createdAt = faker.date.past({ years: 1 });
  const type = faker.helpers.arrayElement(roomTypes);

  // Generate bed count from 2 to 6
  const bedCount = faker.number.int({ min: 2, max: 6 });
  const capacity = bedCount;

  // Legacy capacity calculation for compatibility
  const legacyCapacity =
    type === "single"
      ? 1
      : type === "double" || type === "twin"
        ? 2
        : type === "triple"
          ? 3
          : type === "family"
            ? 4
            : type === "suite" || type === "deluxe"
              ? 3
              : 4;

  const beds =
    type === "single"
      ? { single: 1, double: 0, kingSize: 0 }
      : type === "double"
        ? { single: 0, double: 1, kingSize: 0 }
        : type === "twin"
          ? { single: 2, double: 0, kingSize: 0 }
          : type === "suite" || type === "presidential"
            ? { single: 0, double: 0, kingSize: 1 }
            : { single: 0, double: 1, kingSize: 0 };

  const priceMultiplier =
    type === "presidential"
      ? 5
      : type === "suite" || type === "deluxe"
        ? 3
        : type === "family"
          ? 2
          : 1;

  const pricePerNight =
    faker.number.int({ min: 50, max: 200 }) * priceMultiplier;

  const rentalPeriodsCount = faker.number.int({ min: 0, max: 3 });
  const rentalPeriods = Array.from({ length: rentalPeriodsCount }, () =>
    generateRentalPeriod(pricePerNight)
  );

  return {
    id: faker.string.uuid(),
    hotelId,
    roomNumber: faker.number.int({ min: 101, max: 999 }).toString(),
    type,
    description: faker.lorem.sentence(),
    floor: faker.number.int({ min: 1, max: 15 }),
    capacity,
    size: faker.number.int({ min: 20, max: 100 }),
    bedCount,
    beds,
    amenities: faker.helpers.arrayElements(
      [
        "TV",
        "Air Conditioning",
        "Mini Bar",
        "Safe",
        "Balcony",
        "Sea View",
        "City View",
      ],
      faker.number.int({ min: 2, max: 5 })
    ),
    photos: Array.from({ length: faker.number.int({ min: 2, max: 5 }) }, () =>
      faker.image.urlLoremFlickr({ category: "room", width: 800, height: 600 })
    ),
    pricePerNight,
    status: faker.helpers.weightedArrayElement([
      { value: "available" as const, weight: 6 },
      { value: "occupied" as const, weight: 3 },
      { value: "reserved" as const, weight: 2 },
      { value: "maintenance" as const, weight: 1 },
    ]),
    rentalPeriods,
    lastInspection: faker.date.recent({ days: 30 }),
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateHotels(count: number = 15): Hotel[] {
  const representativeUsers = mockUsers.filter(
    (u) => u.role === "representative"
  );
  const representativeIds = representativeUsers.map((u) => u.id);

  const hotels: Hotel[] = [];

  for (let i = 0; i < count; i++) {
    hotels.push(generateHotel(representativeIds));
  }

  return hotels;
}

export function generateRoomsForHotels(hotels: Hotel[]): Room[] {
  const rooms: Room[] = [];

  hotels.forEach((hotel) => {
    const roomCount = faker.number.int({ min: 10, max: 30 });
    for (let i = 0; i < roomCount; i++) {
      rooms.push(generateRoom(hotel.id));
    }
  });

  return rooms;
}

export const mockHotels = generateHotels();
export const mockRooms = generateRoomsForHotels(mockHotels);
