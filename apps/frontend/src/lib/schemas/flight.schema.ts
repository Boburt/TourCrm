import { z } from 'zod';

export const flightDaysSchema = z.enum([
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]);

export const flightStatusSchema = z.enum([
  'active',
  'cancelled',
  'completed',
]);

export const flightSchema = z.object({
  id: z.string(),
  flightNumber: z.string().min(1, 'Flight number is required'),
  airline: z.string().min(1, 'Airline is required'),
  aircraft: z.string().min(1, 'Aircraft type is required'),
  totalSeats: z.number().int().positive('Total seats must be a positive number'),
  availableSeats: z.number().int().nonnegative('Available seats cannot be negative'),
  origin: z.string().min(1, 'Origin airport is required'),
  destination: z.string().min(1, 'Destination airport is required'),
  departureTime: z.string().min(1, 'Departure time is required'),
  arrivalTime: z.string().min(1, 'Arrival time is required'),
  flightDays: z.array(flightDaysSchema).min(1, 'At least one flight day is required'),
  frequency: z.string().min(1, 'Flight frequency is required'),
  pricePerSeat: z.number().positive('Price per seat must be a positive number'),
  status: flightStatusSchema,
  validFrom: z.string().min(1, 'Valid from date is required'),
  validUntil: z.string().min(1, 'Valid until date is required'),
  notes: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const createFlightSchema = flightSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  availableSeats: true,
});

export const updateFlightSchema = flightSchema
  .omit({
    createdAt: true,
    updatedAt: true,
  })
  .partial()
  .required({ id: true });

export type Flight = z.infer<typeof flightSchema>;
export type CreateFlightInput = z.infer<typeof createFlightSchema>;
export type UpdateFlightInput = z.infer<typeof updateFlightSchema>;
export type FlightDay = z.infer<typeof flightDaysSchema>;
export type FlightStatus = z.infer<typeof flightStatusSchema>;