import { faker } from "../faker";
import {
  Guide,
  GuideStatus,
  GuideSpecialization,
} from "../schemas/guide.schema";

const statuses: GuideStatus[] = ["active", "inactive", "on_leave"];
const specializations: GuideSpecialization[] = [
  "historical",
  "cultural",
  "adventure",
  "nature",
  "culinary",
  "city",
  "museum",
  "general",
];

const languages = ["ru", "en", "uz", "tr", "ar", "zh", "de", "fr", "es"];
const certifications = [
  "Licensed Tourist Guide",
  "Museum Guide Certification",
  "Historical Sites Specialist",
  "Adventure Guide License",
  "First Aid Certified",
  "Cultural Heritage Expert",
];

export function generateGuide(): Guide {
  const createdAt = faker.date.past({ years: 3 });
  const experience = faker.number.int({ min: 1, max: 15 });
  const totalTours = faker.number.int({
    min: experience * 10,
    max: experience * 50,
  });
  const rating = faker.number.float({ min: 3.5, max: 5, fractionDigits: 1 });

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
    dateOfBirth: faker.date.birthdate({ min: 22, max: 65, mode: "age" }),
    languages: faker.helpers.arrayElements(
      languages,
      faker.number.int({ min: 2, max: 4 })
    ),
    specializations: faker.helpers.arrayElements(
      specializations,
      faker.number.int({ min: 1, max: 3 })
    ),
    licenseNumber: faker.string.alphanumeric(10).toUpperCase(),
    certifications: faker.helpers.arrayElements(
      certifications,
      faker.number.int({ min: 1, max: 3 })
    ),
    experience,
    rating,
    totalTours,
    bio: faker.lorem.paragraphs(2),
    status: faker.helpers.weightedArrayElement([
      { value: "active" as const, weight: 8 },
      { value: "inactive" as const, weight: 1 },
      { value: "on_leave" as const, weight: 1 },
    ]),
    availability: [],
    salary: faker.number.int({ min: 800, max: 3000 }),
    commissionRate: faker.number.float({ min: 5, max: 20, fractionDigits: 1 }),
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
    city: faker.location.city(),
    country: faker.location.country(),
    notes: faker.datatype.boolean() ? faker.lorem.paragraph() : undefined,
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateGuides(count: number = 12): Guide[] {
  const guides: Guide[] = [];

  for (let i = 0; i < count; i++) {
    guides.push(generateGuide());
  }

  return guides;
}

export const mockGuides = generateGuides();
