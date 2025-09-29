import { faker } from "../faker";
import {
  TourPackage,
  PackageStatus,
  PackageFlightBooking,
  Transfer,
  Visa,
  Meal,
  ExtraService,
  PackagePricing,
} from "../schemas/package.schema";
import { mockClients } from "./clients";
import { mockHotels } from "./hotels";
import { mockTours } from "./tours";
import { mockUsers } from "./users";
import { mockFlights } from "./flights";

const packageStatuses: PackageStatus[] = ["draft", "published", "archived", "sold"];

const destinations = [
  "Tashkent City Tour",
  "Samarkand Heritage",
  "Bukhara Ancient Silk Road",
  "Golden Ring of Uzbekistan",
  "Fergana Valley Discovery",
  "Khorezm Expedition",
  "Tashkent + Samarkand Classic",
  "Complete Uzbekistan Tour",
];

function generateCharterFlightBooking(): PackageFlightBooking {
  const flight = faker.helpers.arrayElement(mockFlights.filter(f => f.status === "active" && f.availableSeats > 0));
  const seatsBooked = faker.number.int({ min: 1, max: Math.min(10, flight.availableSeats) });
  const bookingDate = faker.date.recent({ days: 30 });

  const passengers = Array.from({ length: seatsBooked }, () => ({
    name: faker.person.fullName(),
    passportNumber: faker.datatype.boolean() ? faker.string.alphanumeric(9).toUpperCase() : undefined,
    age: faker.number.int({ min: 18, max: 70 }),
  }));

  return {
    id: faker.string.uuid(),
    flightId: flight.id,
    seatsBooked,
    pricePerSeat: flight.pricePerSeat,
    totalPrice: flight.pricePerSeat * seatsBooked,
    bookingDate,
    passengers,
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
  };
}

function generateTransfer(startDate: Date): Transfer {
  const date = faker.date.between({ from: startDate, to: new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000) });
  const hour = faker.number.int({ min: 6, max: 20 });
  const time = `${String(hour).padStart(2, "0")}:${faker.number.int({ min: 0, max: 59 }).toString().padStart(2, "0")}`;

  return {
    id: faker.string.uuid(),
    type: faker.helpers.arrayElement(["airport_hotel", "hotel_airport", "hotel_hotel", "custom"]),
    from: faker.location.streetAddress(),
    to: faker.location.streetAddress(),
    date,
    time,
    vehicleType: faker.helpers.arrayElement(["Sedan", "SUV", "Van", "Minibus"]),
    capacity: faker.number.int({ min: 2, max: 15 }),
    price: faker.number.int({ min: 15, max: 100 }),
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
  };
}

function generateVisa(): Visa {
  return {
    id: faker.string.uuid(),
    type: faker.helpers.arrayElement(["tourist", "business", "transit", "other"]),
    country: faker.location.country(),
    duration: faker.number.int({ min: 7, max: 90 }),
    processingTime: faker.number.int({ min: 3, max: 14 }),
    price: faker.number.int({ min: 50, max: 300 }),
    requirements: faker.helpers.arrayElements(
      ["Valid passport", "Photo", "Hotel booking", "Travel insurance", "Bank statement"],
      faker.number.int({ min: 2, max: 4 })
    ),
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
  };
}

function generateMeal(startDate: Date): Meal {
  const date = faker.date.between({ from: startDate, to: new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000) });

  return {
    id: faker.string.uuid(),
    type: faker.helpers.arrayElement(["breakfast", "lunch", "dinner", "snack", "all_inclusive"]),
    description: faker.lorem.sentence(),
    date,
    price: faker.number.int({ min: 10, max: 50 }),
    location: faker.company.name() + " Restaurant",
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
  };
}

function generateExtraService(): ExtraService {
  return {
    id: faker.string.uuid(),
    name: faker.helpers.arrayElement([
      "Travel Insurance",
      "City Tour Guide",
      "Museum Tickets",
      "Photography Service",
      "Translation Service",
      "VIP Airport Service",
    ]),
    description: faker.lorem.sentence(),
    category: faker.helpers.arrayElement(["insurance", "excursion", "guide", "equipment", "other"]),
    price: faker.number.int({ min: 20, max: 200 }),
    quantity: faker.number.int({ min: 1, max: 3 }),
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
  };
}

function calculatePricing(
  charterFlights: PackageFlightBooking[],
  hotelCount: number,
  transfers: Transfer[],
  visas: Visa[],
  meals: Meal[],
  extras: ExtraService[]
): PackagePricing {
  const flightCost = charterFlights.reduce((sum, f) => sum + f.totalPrice, 0);
  const hotelCost = hotelCount * faker.number.int({ min: 50, max: 200 }) * faker.number.int({ min: 3, max: 7 });
  const transferCost = transfers.reduce((sum, t) => sum + t.price, 0);
  const visaCost = visas.reduce((sum, v) => sum + v.price, 0);
  const mealsCost = meals.reduce((sum, m) => sum + m.price, 0);
  const extrasCost = extras.reduce((sum, e) => sum + e.price * e.quantity, 0);

  const totalCost = flightCost + hotelCost + transferCost + visaCost + mealsCost + extrasCost;
  const marginPercent = faker.number.int({ min: 15, max: 30 });
  const marginAmount = totalCost * (marginPercent / 100);
  const totalPrice = totalCost + marginAmount;
  const discount = faker.datatype.boolean() ? faker.number.int({ min: 0, max: 200 }) : 0;
  const finalPrice = totalPrice - discount;

  return {
    flightCost,
    hotelCost,
    transferCost,
    visaCost,
    mealsCost,
    extrasCost,
    totalCost,
    marginPercent,
    marginAmount,
    totalPrice,
    discount,
    discountType: "fixed",
    finalPrice,
  };
}

export function generateTourPackage(
  clientIds: string[],
  hotelIds: string[],
  tourIds: string[],
  creatorIds: string[]
): TourPackage {
  const createdAt = faker.date.past({ years: 1 });
  const startDate = faker.date.soon({ days: 60 });
  const duration = faker.number.int({ min: 3, max: 14 });
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + duration);

  const flightCount = faker.number.int({ min: 0, max: 2 });
  const charterFlights = Array.from({ length: flightCount }, () => generateCharterFlightBooking());

  const hotelCount = faker.number.int({ min: 1, max: 3 });
  const selectedHotels = faker.helpers.arrayElements(hotelIds, hotelCount);

  const transferCount = faker.number.int({ min: 1, max: 4 });
  const transfers = Array.from({ length: transferCount }, () => generateTransfer(startDate));

  const visaCount = faker.number.int({ min: 0, max: 2 });
  const visas = Array.from({ length: visaCount }, () => generateVisa());

  const mealCount = faker.number.int({ min: 3, max: duration * 2 });
  const meals = Array.from({ length: mealCount }, () => generateMeal(startDate));

  const extraCount = faker.number.int({ min: 0, max: 3 });
  const extras = Array.from({ length: extraCount }, () => generateExtraService());

  const selectedTours = faker.helpers.arrayElements(tourIds, faker.number.int({ min: 1, max: 3 }));

  const pricing = calculatePricing(charterFlights, hotelCount, transfers, visas, meals, extras);

  return {
    id: faker.string.uuid(),
    name: faker.helpers.arrayElement(destinations),
    description: faker.lorem.paragraphs(2),
    status: faker.helpers.weightedArrayElement([
      { value: "draft" as const, weight: 2 },
      { value: "published" as const, weight: 5 },
      { value: "archived" as const, weight: 1 },
      { value: "sold" as const, weight: 3 },
    ]),
    destination: faker.location.city(),
    startDate,
    endDate,
    duration,
    maxParticipants: faker.number.int({ min: 1, max: 10 }),
    clientId: faker.datatype.boolean() ? faker.helpers.arrayElement(clientIds) : undefined,
    charterFlights,
    hotelIds: selectedHotels,
    transfers,
    visas,
    meals,
    extras,
    tourIds: selectedTours,
    pricing,
    inclusions: faker.helpers.arrayElements(
      [
        "Accommodation",
        "Airport transfers",
        "Breakfast daily",
        "Guided tours",
        "Entrance fees",
        "Transport as per itinerary",
      ],
      faker.number.int({ min: 3, max: 6 })
    ),
    exclusions: [
      "International flights",
      "Travel insurance",
      "Personal expenses",
      "Tips and gratuities",
      "Meals not mentioned",
    ],
    termsAndConditions: faker.lorem.paragraph(),
    cancellationPolicy: "Free cancellation up to 14 days before departure. 50% refund up to 7 days. No refund after.",
    photos: Array.from({ length: faker.number.int({ min: 3, max: 6 }) }, () =>
      faker.image.urlLoremFlickr({ category: "travel", width: 1200, height: 800 })
    ),
    tags: faker.helpers.arrayElements(["budget", "luxury", "adventure", "cultural", "family", "honeymoon"], faker.number.int({ min: 1, max: 3 })),
    isPublic: faker.datatype.boolean(),
    createdBy: faker.helpers.arrayElement(creatorIds),
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateTourPackages(count: number = 20): TourPackage[] {
  const clientIds = mockClients.map((c) => c.id);
  const hotelIds = mockHotels.map((h) => h.id);
  const tourIds = mockTours.map((t) => t.id);
  const creatorUsers = mockUsers.filter((u) => u.role === "agent" || u.role === "manager");
  const creatorIds = creatorUsers.map((u) => u.id);

  const packages: TourPackage[] = [];

  for (let i = 0; i < count; i++) {
    packages.push(generateTourPackage(clientIds, hotelIds, tourIds, creatorIds));
  }

  return packages;
}

export const mockPackages = generateTourPackages();