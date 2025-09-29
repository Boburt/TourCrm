import { z } from "zod";

export const BookingTypeSchema = z.enum([
  "individual",
  "group",
  "corporate",
  "package",
]);

export const BookingStatusSchema = z.enum([
  "pending",
  "confirmed",
  "checked_in",
  "checked_out",
  "cancelled",
  "no_show",
]);

export const PaymentStatusSchema = z.enum([
  "unpaid",
  "partial",
  "paid",
  "refunded",
]);

export const PaymentMethodSchema = z.enum([
  "cash",
  "card",
  "bank_transfer",
  "online",
  "other",
]);

export const GuestSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  middleName: z.string().optional(),
  dateOfBirth: z.date().optional(),
  passportNumber: z.string().optional(),
  nationality: z.string().optional(),
  specialRequirements: z.string().optional(),
  isPrimary: z.boolean().default(false),
});

export const BookingPaymentSchema = z.object({
  id: z.string().uuid(),
  amount: z.number().min(0),
  method: PaymentMethodSchema,
  date: z.date().default(() => new Date()),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

export const BookingSchema = z.object({
  id: z.string().uuid(),
  bookingNumber: z.string().min(1, "Booking number is required"),
  type: BookingTypeSchema.default("individual"),
  status: BookingStatusSchema.default("pending"),
  clientId: z.string().uuid(),
  hotelId: z.string().uuid(),
  roomId: z.string().uuid(),
  tourId: z.string().uuid().optional(),
  checkInDate: z.date(),
  checkOutDate: z.date(),
  nights: z.number().min(1),
  adults: z.number().min(1).default(1),
  children: z.number().min(0).default(0),
  infants: z.number().min(0).default(0),
  guests: z.array(GuestSchema).min(1, "At least one guest is required"),
  roomPrice: z.number().min(0),
  extraServices: z
    .array(
      z.object({
        id: z.string().uuid(),
        name: z.string().min(1),
        price: z.number().min(0),
        quantity: z.number().min(1).default(1),
      })
    )
    .default([]),
  discount: z.number().min(0).default(0),
  discountType: z.enum(["percent", "fixed"]).default("fixed"),
  totalPrice: z.number().min(0),
  paidAmount: z.number().min(0).default(0),
  paymentStatus: PaymentStatusSchema.default("unpaid"),
  payments: z.array(BookingPaymentSchema).default([]),
  specialRequests: z.string().optional(),
  mealPlan: z
    .enum(["none", "breakfast", "half_board", "full_board", "all_inclusive"])
    .default("breakfast"),
  cancellationReason: z.string().optional(),
  cancelledAt: z.date().optional(),
  cancelledBy: z.string().optional(),
  notes: z.string().optional(),
  source: z
    .enum(["website", "phone", "email", "agent", "partner", "other"])
    .default("agent"),
  assignedAgent: z.string().optional(),
  createdBy: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CreateBookingSchema = BookingSchema.omit({
  id: true,
  bookingNumber: true,
  createdAt: true,
  updatedAt: true,
  paidAmount: true,
  payments: true,
});

export const UpdateBookingSchema = BookingSchema.partial().required({
  id: true,
});

export type Booking = z.infer<typeof BookingSchema>;
export type BookingType = z.infer<typeof BookingTypeSchema>;
export type BookingStatus = z.infer<typeof BookingStatusSchema>;
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
export type Guest = z.infer<typeof GuestSchema>;
export type BookingPayment = z.infer<typeof BookingPaymentSchema>;
export type CreateBooking = z.infer<typeof CreateBookingSchema>;
export type UpdateBooking = z.infer<typeof UpdateBookingSchema>;
