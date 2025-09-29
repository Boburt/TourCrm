import { faker } from "../faker";
import {
  Booking,
  BookingType,
  BookingStatus,
  PaymentStatus,
  PaymentMethod,
  Guest,
  BookingPayment,
} from "../schemas/booking.schema";
import { mockClients } from "./clients";
import { mockHotels, mockRooms } from "./hotels";
import { mockTours } from "./tours";
import { mockUsers } from "./users";

const types: BookingType[] = ["individual", "group", "corporate", "package"];
const statuses: BookingStatus[] = [
  "pending",
  "confirmed",
  "checked_in",
  "checked_out",
  "cancelled",
  "no_show",
];
const paymentStatuses: PaymentStatus[] = [
  "unpaid",
  "partial",
  "paid",
  "refunded",
];
const paymentMethods: PaymentMethod[] = [
  "cash",
  "card",
  "bank_transfer",
  "online",
  "other",
];
const mealPlans = [
  "none",
  "breakfast",
  "half_board",
  "full_board",
  "all_inclusive",
] as const;
const sources = [
  "website",
  "phone",
  "email",
  "agent",
  "partner",
  "other",
] as const;

function generateGuest(isPrimary: boolean = false): Guest {
  return {
    id: faker.string.uuid(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    middleName: faker.datatype.boolean()
      ? faker.person.middleName()
      : undefined,
    dateOfBirth: faker.date.birthdate({ min: 1, max: 80, mode: "age" }),
    passportNumber: faker.datatype.boolean()
      ? faker.string.alphanumeric(9).toUpperCase()
      : undefined,
    nationality: faker.location.country(),
    specialRequirements: faker.datatype.boolean()
      ? faker.lorem.sentence()
      : undefined,
    isPrimary,
  };
}

function generatePayment(maxAmount: number): BookingPayment {
  const minAmount = 100;
  const finalMax = Math.max(maxAmount, minAmount + 1);

  return {
    id: faker.string.uuid(),
    amount: faker.number.int({ min: minAmount, max: finalMax }),
    method: faker.helpers.arrayElement(paymentMethods),
    date: faker.date.recent({ days: 30 }),
    reference: faker.string.alphanumeric(12).toUpperCase(),
    notes: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
  };
}

export function generateBooking(): Booking {
  const client = faker.helpers.arrayElement(mockClients);
  const hotel = faker.helpers.arrayElement(mockHotels);
  const hotelRooms = mockRooms.filter(
    (r) => r.hotelId === hotel.id && r.status === "available"
  );

  if (hotelRooms.length === 0) {
    throw new Error("No available rooms for booking");
  }

  const room = faker.helpers.arrayElement(hotelRooms);
  const createdAt = faker.date.past({ years: 1 });
  const checkInDate = faker.date.soon({ days: 60, refDate: createdAt });
  const nights = faker.number.int({ min: 1, max: 14 });
  const checkOutDate = new Date(checkInDate);
  checkOutDate.setDate(checkOutDate.getDate() + nights);

  const adults = faker.number.int({ min: 1, max: 4 });
  const children = faker.number.int({ min: 0, max: 2 });
  const infants = faker.number.int({ min: 0, max: 1 });

  const guests: Guest[] = [generateGuest(true)];
  const totalGuests = adults - 1 + children;
  for (let i = 0; i < totalGuests; i++) {
    guests.push(generateGuest(false));
  }

  const roomPrice = room.pricePerNight * nights;
  const extraServices = faker.datatype.boolean()
    ? Array.from({ length: faker.number.int({ min: 1, max: 3 }) }, () => ({
        id: faker.string.uuid(),
        name: faker.helpers.arrayElement([
          "Airport Transfer",
          "Late Checkout",
          "Extra Bed",
          "Breakfast",
          "Spa Service",
        ]),
        price: faker.number.int({ min: 10, max: 100 }),
        quantity: 1,
      }))
    : [];

  const extraServicesTotal = extraServices.reduce(
    (sum, s) => sum + s.price * s.quantity,
    0
  );
  const subtotal = roomPrice + extraServicesTotal;

  const discount = faker.datatype.boolean()
    ? faker.number.int({ min: 0, max: 20 })
    : 0;
  const discountType = faker.helpers.arrayElement([
    "percent",
    "fixed",
  ] as const);
  const discountAmount =
    discountType === "percent" ? (subtotal * discount) / 100 : discount;

  const totalPrice = Math.max(0, subtotal - discountAmount);

  const status = faker.helpers.weightedArrayElement([
    { value: "confirmed" as const, weight: 5 },
    { value: "pending" as const, weight: 2 },
    { value: "checked_in" as const, weight: 2 },
    { value: "checked_out" as const, weight: 3 },
    { value: "cancelled" as const, weight: 1 },
    { value: "no_show" as const, weight: 0.5 },
  ]);

  let paymentStatus: PaymentStatus = "unpaid";
  let paidAmount = 0;
  const payments: BookingPayment[] = [];

  if (status !== "pending" && status !== "cancelled") {
    const paymentCount = faker.number.int({ min: 1, max: 2 });
    for (let i = 0; i < paymentCount; i++) {
      const payment = generatePayment(totalPrice - paidAmount);
      payments.push(payment);
      paidAmount += payment.amount;
    }

    if (paidAmount >= totalPrice) {
      paymentStatus = "paid";
      paidAmount = totalPrice;
    } else if (paidAmount > 0) {
      paymentStatus = "partial";
    }
  }

  const hasTour = faker.datatype.boolean({ probability: 0.3 });
  const tourId = hasTour ? faker.helpers.arrayElement(mockTours).id : undefined;

  const agentUsers = mockUsers.filter(
    (u) => u.role === "agent" || u.role === "manager"
  );
  const creatorUsers = mockUsers.filter(
    (u) => u.role === "agent" || u.role === "manager" || u.role === "admin"
  );

  return {
    id: faker.string.uuid(),
    bookingNumber: `BK${faker.string.alphanumeric(8).toUpperCase()}`,
    type: faker.helpers.arrayElement(types),
    status,
    clientId: client.id,
    hotelId: hotel.id,
    roomId: room.id,
    tourId,
    checkInDate,
    checkOutDate,
    nights,
    adults,
    children,
    infants,
    guests,
    roomPrice,
    extraServices,
    discount,
    discountType,
    totalPrice,
    paidAmount,
    paymentStatus,
    payments,
    specialRequests: faker.datatype.boolean()
      ? faker.lorem.paragraph()
      : undefined,
    mealPlan: faker.helpers.arrayElement(mealPlans),
    cancellationReason:
      status === "cancelled" ? faker.lorem.sentence() : undefined,
    cancelledAt:
      status === "cancelled" ? faker.date.recent({ days: 10 }) : undefined,
    cancelledBy:
      status === "cancelled"
        ? faker.helpers.arrayElement(agentUsers).id
        : undefined,
    notes: faker.datatype.boolean() ? faker.lorem.paragraph() : undefined,
    source: faker.helpers.arrayElement(sources),
    assignedAgent: faker.helpers.arrayElement(agentUsers).id,
    createdBy: faker.helpers.arrayElement(creatorUsers).id,
    createdAt,
    updatedAt: faker.date.between({ from: createdAt, to: new Date() }),
  };
}

export function generateBookings(count: number = 80): Booking[] {
  const bookings: Booking[] = [];

  for (let i = 0; i < count; i++) {
    try {
      bookings.push(generateBooking());
    } catch (error) {
      console.warn("Failed to generate booking:", error);
    }
  }

  return bookings;
}

export const mockBookings = generateBookings();
