import { faker } from "../faker";
import {
  Client,
  ClientSegment,
  ClientStatus,
  ClientPreferences,
} from "../schemas/client.schema";
import { mockUsers } from "./users";

const segments: ClientSegment[] = [
  "vip",
  "regular",
  "budget",
  "corporate",
  "family",
];
const statuses: ClientStatus[] = ["active", "inactive", "blocked"];
const sources = [
  "website",
  "phone",
  "email",
  "referral",
  "social",
  "other",
] as const;
const travelStyles = ["luxury", "comfort", "budget", "adventure"] as const;
const accommodationTypes = ["hotel", "resort", "apartment", "hostel"] as const;

const popularDestinations = [
  "Paris",
  "London",
  "Dubai",
  "Istanbul",
  "Barcelona",
  "Rome",
  "Maldives",
  "Bali",
  "Tokyo",
  "New York",
  "Prague",
  "Vienna",
  "Samarkand",
  "Bukhara",
];

const dietaryRestrictions = [
  "Vegetarian",
  "Vegan",
  "Halal",
  "Kosher",
  "Gluten-free",
  "Lactose-free",
];

function generateClientPreferences(): ClientPreferences {
  return {
    preferredDestinations: faker.helpers.arrayElements(
      popularDestinations,
      faker.number.int({ min: 1, max: 4 })
    ),
    budgetRange: {
      min: faker.number.int({ min: 500, max: 2000 }),
      max: faker.number.int({ min: 3000, max: 10000 }),
    },
    travelStyle: faker.helpers.arrayElement(travelStyles),
    accommodation: faker.helpers.arrayElement(accommodationTypes),
    dietaryRestrictions: faker.datatype.boolean()
      ? faker.helpers.arrayElements(
          dietaryRestrictions,
          faker.number.int({ min: 0, max: 2 })
        )
      : [],
    specialRequirements: faker.datatype.boolean()
      ? faker.lorem.sentence()
      : undefined,
    language: faker.helpers.arrayElement(["ru", "en", "uz"]),
  };
}

export function generateClient(agentIds?: string[]): Client {
  const createdAt = faker.date.past({ years: 3 });
  const totalBookings = faker.number.int({ min: 0, max: 20 });
  const totalSpent =
    totalBookings > 0 ? faker.number.int({ min: 500, max: 50000 }) : 0;
  const segment = faker.helpers.arrayElement(segments);

  return {
    id: faker.string.uuid(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    middleName: faker.datatype.boolean()
      ? faker.person.middleName()
      : undefined,
    email: faker.internet.email(),
    phone: faker.phone.number(),
    passportNumber: faker.datatype.boolean()
      ? faker.string.alphanumeric(9).toUpperCase()
      : undefined,
    dateOfBirth: faker.date.birthdate({ min: 18, max: 80, mode: "age" }),
    nationality: faker.location.country(),
    address: faker.location.streetAddress(true),
    city: faker.location.city(),
    country: faker.location.country(),
    segment,
    status: faker.helpers.weightedArrayElement([
      { value: "active" as const, weight: 8 },
      { value: "inactive" as const, weight: 1.5 },
      { value: "blocked" as const, weight: 0.5 },
    ]),
    preferences: generateClientPreferences(),
    tags: faker.helpers.arrayElements(
      [
        "frequent_traveler",
        "early_booker",
        "last_minute",
        "family_oriented",
        "business",
      ],
      faker.number.int({ min: 0, max: 3 })
    ),
    notes: faker.datatype.boolean() ? faker.lorem.paragraph() : undefined,
    loyaltyPoints: faker.number.int({ min: 0, max: 5000 }),
    totalBookings,
    totalSpent,
    source: faker.helpers.arrayElement(sources),
    referredBy: faker.datatype.boolean() ? faker.person.fullName() : undefined,
    assignedAgent:
      agentIds && agentIds.length > 0
        ? faker.helpers.arrayElement(agentIds)
        : undefined,
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateClients(count: number = 50): Client[] {
  const agentUsers = mockUsers.filter(
    (u) => u.role === "agent" || u.role === "manager"
  );
  const agentIds = agentUsers.map((u) => u.id);

  const clients: Client[] = [];

  for (let i = 0; i < count; i++) {
    clients.push(generateClient(agentIds));
  }

  return clients;
}

export const mockClients = generateClients();
