import { faker } from "../faker";
import { Attraction, AttractionCategory } from "../schemas/tour.schema";

const categories: AttractionCategory[] = [
  "historical",
  "museum",
  "nature",
  "religious",
  "entertainment",
  "shopping",
  "restaurant",
  "monument",
  "park",
  "other",
];

const holyAttractions = [
  // Mecca Attractions
  {
    name: "Masjid al-Haram (Grand Mosque)",
    category: "religious" as const,
    description:
      "The holiest site in Islam, home to the Kaaba. The focal point of the Hajj and Umrah pilgrimages.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 180,
    rating: 5.0,
  },
  {
    name: "Kaaba",
    category: "religious" as const,
    description:
      "The most sacred site in Islam, the House of Allah. Muslims around the world face the Kaaba during prayers.",
    entryFee: 0,
    openingHours: "24 Hours (within Masjid al-Haram)",
    visitDuration: 120,
    rating: 5.0,
  },
  {
    name: "Safa and Marwa",
    category: "religious" as const,
    description:
      "Two hills inside Masjid al-Haram where pilgrims perform Sa'i, walking between them seven times.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 60,
    rating: 5.0,
  },
  {
    name: "Mount Arafat",
    category: "religious" as const,
    description:
      "The Mount of Mercy where Prophet Muhammad delivered his farewell sermon. Essential site for Hajj pilgrims.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 240,
    rating: 5.0,
  },
  {
    name: "Mina",
    category: "religious" as const,
    description:
      "Valley where pilgrims stay during Hajj and perform the symbolic stoning of the devil ritual.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 180,
    rating: 4.9,
  },
  {
    name: "Muzdalifah",
    category: "religious" as const,
    description:
      "Open area where Hajj pilgrims spend a night under the stars and collect pebbles for stoning rituals.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 360,
    rating: 4.9,
  },
  {
    name: "Jabal al-Nour (Cave of Hira)",
    category: "religious" as const,
    description:
      "Mountain containing the cave where Prophet Muhammad received his first revelation from Angel Gabriel.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 180,
    rating: 4.8,
  },
  {
    name: "Jabal Thawr",
    category: "religious" as const,
    description:
      "Mountain with the cave where Prophet Muhammad and Abu Bakr hid during their migration to Medina.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 150,
    rating: 4.7,
  },
  // Medina Attractions
  {
    name: "Masjid an-Nabawi (Prophet's Mosque)",
    category: "religious" as const,
    description:
      "The second holiest mosque in Islam, built by Prophet Muhammad and containing his tomb.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 180,
    rating: 5.0,
  },
  {
    name: "Rawdah Sharif",
    category: "religious" as const,
    description:
      "Sacred area between Prophet Muhammad's tomb and pulpit, described as a garden from Paradise.",
    entryFee: 0,
    openingHours: "Limited access times",
    visitDuration: 30,
    rating: 5.0,
  },
  {
    name: "Masjid Quba",
    category: "religious" as const,
    description:
      "The first mosque built in Islam. Praying here is said to be equivalent to performing Umrah.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 60,
    rating: 4.9,
  },
  {
    name: "Mount Uhud",
    category: "historical" as const,
    description:
      "Site of the Battle of Uhud. Contains the cemetery of 70 companions who were martyred in the battle.",
    entryFee: 0,
    openingHours: "Sunrise to Sunset",
    visitDuration: 120,
    rating: 4.8,
  },
  {
    name: "Jannat al-Baqi",
    category: "religious" as const,
    description:
      "Historic cemetery containing graves of many companions and family members of Prophet Muhammad.",
    entryFee: 0,
    openingHours: "After Fajr and Asr prayers",
    visitDuration: 60,
    rating: 4.8,
  },
  {
    name: "Masjid Qiblatain",
    category: "religious" as const,
    description:
      "Mosque where the direction of prayer (Qibla) was changed from Jerusalem to Mecca.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 45,
    rating: 4.7,
  },
  {
    name: "Masjid al-Jumu'ah",
    category: "religious" as const,
    description:
      "Mosque where Prophet Muhammad offered the first Jumu'ah (Friday) prayer after migration to Medina.",
    entryFee: 0,
    openingHours: "24 Hours",
    visitDuration: 30,
    rating: 4.6,
  },
  {
    name: "Date Market (Souq al-Tamr)",
    category: "shopping" as const,
    description:
      "Traditional market specializing in dates, especially the famous Ajwa dates of Medina.",
    entryFee: 0,
    openingHours: "8:00 AM - 11:00 PM",
    visitDuration: 90,
    rating: 4.5,
  },
];

export function generateAttraction(baseData?: Partial<Attraction>): Attraction {
  const createdAt = faker.date.past({ years: 2 });
  const base = baseData
    ? holyAttractions.find((a) => a.name === baseData.name)
    : faker.helpers.arrayElement(holyAttractions);

  return {
    id: faker.string.uuid(),
    name: base?.name || faker.location.city(),
    description: base?.description || faker.lorem.paragraphs(2),
    category:
      (base?.category as AttractionCategory) ||
      faker.helpers.arrayElement(categories),
    address: base?.name.includes("Masjid") || base?.name.includes("Mount") || base?.name.includes("Jabal")
      ? base.name.includes("Medina") || base?.name.includes("Nabawi") || base?.name.includes("Quba") || base?.name.includes("Uhud") || base?.name.includes("Baqi") || base?.name.includes("Qiblatain") || base?.name.includes("Jumu'ah") || base?.name.includes("Date Market")
        ? "Medina, Saudi Arabia"
        : "Mecca, Saudi Arabia"
      : faker.location.streetAddress(true),
    coordinates: {
      lat: base?.name.includes("Medina") || base?.name.includes("Nabawi") || base?.name.includes("Quba") || base?.name.includes("Uhud") || base?.name.includes("Baqi") || base?.name.includes("Qiblatain") || base?.name.includes("Jumu'ah") || base?.name.includes("Date Market")
        ? faker.location.latitude({ min: 24.4, max: 24.5 })
        : faker.location.latitude({ min: 21.3, max: 21.5 }),
      lng: base?.name.includes("Medina") || base?.name.includes("Nabawi") || base?.name.includes("Quba") || base?.name.includes("Uhud") || base?.name.includes("Baqi") || base?.name.includes("Qiblatain") || base?.name.includes("Jumu'ah") || base?.name.includes("Date Market")
        ? faker.location.longitude({ min: 39.5, max: 39.7 })
        : faker.location.longitude({ min: 39.7, max: 39.9 }),
    },
    photos: Array.from({ length: faker.number.int({ min: 3, max: 6 }) }, () =>
      faker.image.urlLoremFlickr({
        category: "travel",
        width: 1200,
        height: 800,
      })
    ),
    entryFee: base?.entryFee ?? faker.number.int({ min: 0, max: 50 }),
    openingHours: base?.openingHours || "9:00 AM - 6:00 PM",
    website: faker.datatype.boolean() ? faker.internet.url() : undefined,
    phone: faker.phone.number(),
    rating:
      base?.rating ??
      faker.number.float({ min: 3.5, max: 5, fractionDigits: 1 }),
    reviewCount: faker.number.int({ min: 10, max: 500 }),
    visitDuration:
      base?.visitDuration ?? faker.number.int({ min: 30, max: 180 }),
    isActive: faker.datatype.boolean({ probability: 0.9 }),
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
    ...baseData,
  };
}

export function generateAttractions(count: number = 50): Attraction[] {
  const attractions: Attraction[] = [];

  holyAttractions.forEach((attraction) => {
    attractions.push(generateAttraction({ name: attraction.name }));
  });

  const remaining = Math.max(0, count - holyAttractions.length);
  for (let i = 0; i < remaining; i++) {
    attractions.push(generateAttraction());
  }

  return attractions;
}

export const mockAttractions = generateAttractions();
