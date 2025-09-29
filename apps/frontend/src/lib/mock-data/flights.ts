import { faker } from "../faker";
import {
  Flight,
  FlightDay,
  FlightStatus,
} from "../schemas/flight.schema";

const airlines = [
  "Uzbekistan Airways",
  "Saudi Arabian Airlines",
  "Flynas",
  "Air Arabia",
  "Turkish Airlines",
  "Flydubai",
  "Qatar Airways",
];

const aircraftTypes = [
  "Boeing 737-800",
  "Boeing 767-300",
  "Airbus A320",
  "Airbus A321",
  "Boeing 787-9",
  "Airbus A330",
];

const routes = [
  // Direct routes to Jeddah (for Mecca)
  { origin: "TAS", destination: "JED", originName: "Tashkent", destName: "Jeddah" },
  { origin: "SAM", destination: "JED", originName: "Samarkand", destName: "Jeddah" },
  { origin: "BHK", destination: "JED", originName: "Bukhara", destName: "Jeddah" },
  { origin: "UGC", destination: "JED", originName: "Urgench", destName: "Jeddah" },

  // Direct routes to Medina
  { origin: "TAS", destination: "MED", originName: "Tashkent", destName: "Medina" },
  { origin: "SAM", destination: "MED", originName: "Samarkand", destName: "Medina" },
  { origin: "BHK", destination: "MED", originName: "Bukhara", destName: "Medina" },

  // Connection routes via Istanbul
  { origin: "TAS", destination: "IST", originName: "Tashkent", destName: "Istanbul" },
  { origin: "IST", destination: "JED", originName: "Istanbul", destName: "Jeddah" },
  { origin: "IST", destination: "MED", originName: "Istanbul", destName: "Medina" },

  // Connection routes via Dubai
  { origin: "TAS", destination: "DXB", originName: "Tashkent", destName: "Dubai" },
  { origin: "DXB", destination: "JED", originName: "Dubai", destName: "Jeddah" },
  { origin: "DXB", destination: "MED", originName: "Dubai", destName: "Medina" },
];

const daysOfWeek: FlightDay[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const statuses: FlightStatus[] = ["active", "cancelled", "completed"];

function generateFlightDays(): FlightDay[] {
  const numDays = faker.number.int({ min: 1, max: 3 });
  return faker.helpers.arrayElements(daysOfWeek, numDays).sort((a, b) => {
    const order = daysOfWeek.indexOf(a) - daysOfWeek.indexOf(b);
    return order;
  });
}

function formatFlightDaysToFrequency(days: FlightDay[]): string {
  if (days.length === 7) return "Daily";
  if (days.length === 1) return `Weekly on ${days[0].charAt(0).toUpperCase() + days[0].slice(1)}`;
  return `${days.length}x per week`;
}

function generateFlightTimes() {
  const departureHour = faker.number.int({ min: 0, max: 23 });
  const departureMinute = faker.helpers.arrayElement([0, 15, 30, 45]);
  const departureTime = `${String(departureHour).padStart(2, "0")}:${String(departureMinute).padStart(2, "0")}`;

  const flightDuration = faker.number.int({ min: 2, max: 6 });
  const arrivalHour = (departureHour + flightDuration) % 24;
  const arrivalMinute = faker.helpers.arrayElement([0, 15, 30, 45]);
  const arrivalTime = `${String(arrivalHour).padStart(2, "0")}:${String(arrivalMinute).padStart(2, "0")}`;

  return { departureTime, arrivalTime };
}

export function generateFlight(): Flight {
  const createdAt = faker.date.past({ years: 1 });
  const route = faker.helpers.arrayElement(routes);
  const airline = faker.helpers.arrayElement(airlines);
  const aircraft = faker.helpers.arrayElement(aircraftTypes);

  const totalSeats = faker.number.int({ min: 150, max: 250 });
  const availableSeats = faker.number.int({ min: 0, max: totalSeats });

  const flightDays = generateFlightDays();
  const frequency = formatFlightDaysToFrequency(flightDays);
  const times = generateFlightTimes();

  const validFrom = faker.date.soon({ days: 7 });
  const validUntil = faker.date.future({ years: 1, refDate: validFrom });

  const flightNumber = `${airline.substring(0, 2).toUpperCase()}${faker.number.int({ min: 100, max: 999 })}`;

  return {
    id: faker.string.uuid(),
    flightNumber,
    airline,
    aircraft,
    totalSeats,
    availableSeats,
    origin: `${route.originName} (${route.origin})`,
    destination: `${route.destName} (${route.destination})`,
    departureTime: times.departureTime,
    arrivalTime: times.arrivalTime,
    flightDays,
    frequency,
    pricePerSeat: faker.number.int({ min: 200, max: 800 }),
    status: faker.helpers.weightedArrayElement([
      { value: "active" as const, weight: 8 },
      { value: "cancelled" as const, weight: 1 },
      { value: "completed" as const, weight: 1 },
    ]),
    validFrom: validFrom.toISOString(),
    validUntil: validUntil.toISOString(),
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
    createdAt: createdAt.toISOString(),
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }).toISOString(),
  };
}

export function generateFlights(count: number = 12): Flight[] {
  const flights: Flight[] = [];

  for (let i = 0; i < count; i++) {
    flights.push(generateFlight());
  }

  return flights;
}

export const mockFlights = generateFlights();