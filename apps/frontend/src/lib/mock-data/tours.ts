import { faker } from "../faker";
import { Tour, TourStatus, TourType, TourPoint } from "../schemas/tour.schema";
import { mockGuides } from "./guides";
import { mockUsers } from "./users";

const statuses: TourStatus[] = [
  "scheduled",
  "in_progress",
  "completed",
  "cancelled",
];
const types: TourType[] = [
  "city",
  "museum",
  "nature",
  "adventure",
  "cultural",
  "culinary",
  "shopping",
  "custom",
];

const difficulties = ["easy", "moderate", "difficult"] as const;
const mealPlans = [
  "none",
  "breakfast",
  "half_board",
  "full_board",
  "all_inclusive",
] as const;

const popularTourNames = [
  "Historic City Walking Tour",
  "Old Town Discovery",
  "Museum and Heritage Tour",
  "Silk Road Adventure",
  "Mountain Trekking Experience",
  "Culinary Journey",
  "Sunset Desert Safari",
  "Architectural Wonders Tour",
  "Local Markets and Bazaars",
  "Cultural Immersion Experience",
];

const pointsOfInterest = [
  "Registan Square",
  "Shah-i-Zinda",
  "Bibi-Khanym Mosque",
  "Gur-e-Amir Mausoleum",
  "Ulugh Beg Observatory",
  "Ark Fortress",
  "Bolo Hauz Mosque",
  "Chor Minor",
  "Kalyan Minaret",
  "Local Bazaar",
  "Museum",
  "Palace",
];

function generateTourPoint(order: number): TourPoint {
  return {
    id: faker.string.uuid(),
    name: faker.helpers.arrayElement(pointsOfInterest),
    description: faker.lorem.paragraph(),
    duration: faker.number.int({ min: 15, max: 90 }),
    order,
    coordinates: {
      lat: faker.location.latitude({ min: 39, max: 42 }),
      lng: faker.location.longitude({ min: 60, max: 70 }),
    },
  };
}

export function generateTour(guideIds: string[], creatorIds: string[]): Tour {
  const createdAt = faker.date.past({ years: 1 });
  const tourDate = faker.date.soon({ days: 60 });
  const duration = faker.number.int({ min: 2, max: 8 });
  const startHour = faker.number.int({ min: 8, max: 16 });
  const startTime = `${String(startHour).padStart(2, "0")}:00`;
  const endTime = `${String(startHour + duration).padStart(2, "0")}:00`;

  const maxParticipants = faker.number.int({ min: 10, max: 30 });
  const pricePerPerson = faker.number.int({ min: 20, max: 150 });
  const currentParticipants = faker.number.int({
    min: 0,
    max: maxParticipants,
  });
  const totalPrice = pricePerPerson * currentParticipants;

  const routePoints = Array.from(
    { length: faker.number.int({ min: 3, max: 7 }) },
    (_, i) => generateTourPoint(i + 1)
  );

  return {
    id: faker.string.uuid(),
    name: faker.helpers.arrayElement(popularTourNames),
    description: faker.lorem.paragraphs(2),
    type: faker.helpers.arrayElement(types),
    status: faker.helpers.weightedArrayElement([
      { value: "scheduled" as const, weight: 5 },
      { value: "in_progress" as const, weight: 1 },
      { value: "completed" as const, weight: 3 },
      { value: "cancelled" as const, weight: 1 },
    ]),
    guideId: faker.helpers.arrayElement(guideIds),
    date: tourDate,
    startTime,
    endTime,
    duration,
    meetingPoint: faker.location.streetAddress(true),
    meetingPointCoordinates: {
      lat: faker.location.latitude({ min: 39, max: 42 }),
      lng: faker.location.longitude({ min: 60, max: 70 }),
    },
    route: routePoints,
    participants: [],
    maxParticipants,
    minParticipants: faker.number.int({ min: 1, max: 5 }),
    pricePerPerson,
    totalPrice,
    languages: faker.helpers.arrayElements(
      ["ru", "en", "uz"],
      faker.number.int({ min: 1, max: 2 })
    ),
    difficulty: faker.helpers.arrayElement(difficulties),
    included: [
      "Professional guide",
      "Entrance fees",
      "Transportation",
      faker.helpers.arrayElement(["Water bottle", "Snacks", "Lunch"]),
    ],
    notIncluded: ["Personal expenses", "Tips", "Additional meals"],
    requirements: faker.helpers.arrayElements(
      [
        "Comfortable shoes",
        "Sun protection",
        "Camera",
        "Water bottle",
        "Valid ID",
      ],
      faker.number.int({ min: 2, max: 4 })
    ),
    transportation: faker.helpers.arrayElement([
      "Walking",
      "Bus",
      "Van",
      "Car",
    ]),
    photos: Array.from({ length: faker.number.int({ min: 3, max: 6 }) }, () =>
      faker.image.urlLoremFlickr({
        category: "travel",
        width: 1200,
        height: 800,
      })
    ),
    cancellationPolicy:
      "Free cancellation up to 24 hours before the tour starts.",
    weatherDependent: faker.datatype.boolean(),
    notes: faker.datatype.boolean() ? faker.lorem.paragraph() : undefined,
    createdBy: faker.helpers.arrayElement(creatorIds),
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateTours(count: number = 30): Tour[] {
  const guideIds = mockGuides
    .filter((g) => g.status === "active")
    .map((g) => g.id);
  const creatorUsers = mockUsers.filter(
    (u) => u.role === "agent" || u.role === "manager"
  );
  const creatorIds = creatorUsers.map((u) => u.id);

  const tours: Tour[] = [];

  for (let i = 0; i < count; i++) {
    tours.push(generateTour(guideIds, creatorIds));
  }

  return tours;
}

export const mockTours = generateTours();
