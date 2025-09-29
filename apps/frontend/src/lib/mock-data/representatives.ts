import { faker } from "../faker";
import {
  Representative,
  RepresentativeStatus,
  Inspection,
  InspectionStatus,
} from "../schemas/representative.schema";
import { mockHotels, mockRooms } from "./hotels";

const statuses: RepresentativeStatus[] = ["active", "inactive", "on_leave"];
const inspectionStatuses: InspectionStatus[] = [
  "clean",
  "needs_cleaning",
  "needs_repair",
  "maintenance_required",
];

const languages = ["ru", "en", "uz", "ar", "tr"];

export function generateRepresentative(hotelIds: string[]): Representative {
  const createdAt = faker.date.past({ years: 2 });
  const totalInspections = faker.number.int({ min: 10, max: 500 });
  const averageRating = faker.number.float({
    min: 3.5,
    max: 5,
    fractionDigits: 1,
  });

  return {
    id: faker.string.uuid(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    middleName: faker.datatype.boolean()
      ? faker.person.middleName()
      : undefined,
    email: faker.internet.email(),
    phone: faker.phone.number(),
    photo: faker.image.avatar(),
    dateOfBirth: faker.date.birthdate({ min: 22, max: 60, mode: "age" }),
    status: faker.helpers.weightedArrayElement([
      { value: "active" as const, weight: 8 },
      { value: "inactive" as const, weight: 1 },
      { value: "on_leave" as const, weight: 1 },
    ]),
    assignedHotels: faker.helpers.arrayElements(
      hotelIds,
      faker.number.int({ min: 1, max: Math.min(5, hotelIds.length) })
    ),
    languages: faker.helpers.arrayElements(
      languages,
      faker.number.int({ min: 2, max: 3 })
    ),
    totalInspections,
    averageRating,
    emergencyContact: {
      name: faker.person.fullName(),
      phone: faker.phone.number(),
      relationship: faker.helpers.arrayElement([
        "spouse",
        "parent",
        "sibling",
        "friend",
      ]),
    },
    address: faker.location.streetAddress(true),
    city: faker.helpers.arrayElement(["Mecca", "Medina", "Jeddah"]),
    country: "Saudi Arabia",
    salary: faker.number.int({ min: 800, max: 2000 }),
    hireDate: faker.date.past({ years: 3 }),
    notes: faker.datatype.boolean() ? `Experienced in Umrah guidance and ${faker.helpers.arrayElement(["Hajj procedures", "holy site navigation", "pilgrim assistance", "group coordination"])}. ${faker.lorem.sentence()}` : undefined,
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateInspection(
  representativeId: string,
  hotelId: string,
  roomId: string
): Inspection {
  const date = faker.date.recent({ days: 60 });
  const cleanliness = faker.number.int({ min: 3, max: 5 });
  const amenities = faker.number.int({ min: 3, max: 5 });
  const maintenance = faker.number.int({ min: 3, max: 5 });
  const overallRating = Math.round((cleanliness + amenities + maintenance) / 3);

  const status: InspectionStatus =
    overallRating >= 4.5
      ? "clean"
      : overallRating >= 4
        ? "needs_cleaning"
        : overallRating >= 3
          ? "needs_repair"
          : "maintenance_required";

  const hasIssues = faker.datatype.boolean() && overallRating < 5;
  const issues = hasIssues
    ? Array.from({ length: faker.number.int({ min: 1, max: 3 }) }, () => ({
        type: faker.helpers.arrayElement([
          "cleaning",
          "maintenance",
          "amenity",
          "other",
        ] as const),
        description: faker.lorem.sentence(),
        priority: faker.helpers.arrayElement([
          "low",
          "medium",
          "high",
          "urgent",
        ] as const),
        resolved: faker.datatype.boolean(),
      }))
    : [];

  return {
    id: faker.string.uuid(),
    representativeId,
    hotelId,
    roomId,
    date,
    status,
    cleanliness,
    amenities,
    maintenance,
    overallRating,
    issues,
    photos: Array.from(
      { length: faker.number.int({ min: 0, max: 4 }) },
      () => ({
        url: faker.image.urlLoremFlickr({
          category: "room",
          width: 800,
          height: 600,
        }),
        caption: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
      })
    ),
    notes: faker.datatype.boolean() ? faker.lorem.paragraph() : undefined,
    nextInspectionDate: faker.date.future({ years: 0.25 }),
    completedAt: faker.date.between({ from: date, to: new Date() }),
    createdAt: date,
  };
}

export function generateRepresentatives(count: number = 8): Representative[] {
  const hotelIds = mockHotels.map((h) => h.id);
  const representatives: Representative[] = [];

  for (let i = 0; i < count; i++) {
    representatives.push(generateRepresentative(hotelIds));
  }

  return representatives;
}

export function generateInspections(
  representatives: Representative[],
  count: number = 100
): Inspection[] {
  const inspections: Inspection[] = [];

  for (let i = 0; i < count; i++) {
    const representative = faker.helpers.arrayElement(representatives);
    const hotelId = faker.helpers.arrayElement(representative.assignedHotels);
    const hotelRooms = mockRooms.filter((r) => r.hotelId === hotelId);

    if (hotelRooms.length > 0) {
      const room = faker.helpers.arrayElement(hotelRooms);
      inspections.push(generateInspection(representative.id, hotelId, room.id));
    }
  }

  return inspections;
}

export const mockRepresentatives = generateRepresentatives();
export const mockInspections = generateInspections(mockRepresentatives);
