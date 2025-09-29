# Charter Flights Implementation

## Overview

Charter flights functionality has been successfully integrated into the Tour CRM system. Tour operators can now purchase entire chartered aircraft and manage seat bookings for their tour packages or sell to other tour companies.

## Features Implemented

### 1. Charter Flights Management (`/dashboard/flights`)

#### Flight Schema (`flight.schema.ts`)
- **Flight Number**: Unique flight identifier
- **Airline**: Carrier name (e.g., Uzbekistan Airways)
- **Aircraft Type**: Aircraft model (e.g., Boeing 737-800)
- **Total Seats**: Full capacity of the aircraft
- **Available Seats**: Real-time seat availability tracking
- **Route**: Origin and destination airports/cities
- **Schedule**:
  - Flight days (Monday - Sunday selection)
  - Departure and arrival times
  - Frequency description (e.g., "2x per week")
- **Pricing**: Price per seat in USD
- **Status**: Active, Cancelled, or Completed
- **Validity Period**: Start and end dates for flight operations
- **Notes**: Additional information

#### Components
- **FlightsTable**: Display and manage all charter flights
  - Sortable columns
  - Search by flight number, airline, or route
  - Filter by status
  - Actions: View, Edit, Delete
- **CreateFlightDialog**: Form for adding new charter flights
  - Multi-day selection for flight schedule
  - Real-time validation
  - Automatic frequency calculation

#### Server Actions
- `getFlights()`: Retrieve all flights
- `getFlightById(id)`: Get specific flight details
- `createFlight(data)`: Add new charter flight
- `updateFlight(data)`: Modify flight details
- `deleteFlight(id)`: Remove flight
- `bookFlightSeats(flightId, seats)`: Reserve seats (auto-decrements availability)
- `getAvailableFlights(origin?, destination?)`: Filter active flights with available seats

### 2. Package Integration

#### Updated Package Schema
Replaced old `flights` array with `charterFlights` array:

```typescript
charterFlights: PackageFlightBooking[] = {
  id: string
  flightId: string  // Reference to charter flight
  seatsBooked: number
  pricePerSeat: number
  totalPrice: number
  bookingDate: Date
  passengers?: Array<{
    name: string
    passportNumber?: string
    age?: number
  }>
  notes?: string
}
```

#### Components
- **CharterFlightSelector**: Interactive flight booking interface
  - Browse available charter flights
  - View flight details (aircraft, schedule, pricing)
  - Select number of seats to book
  - Real-time price calculation
  - Add multiple flights to package

- **PackageFlightsDisplay**: Read-only flight information display
  - Shows all charter flights in a package
  - Flight details (airline, route, schedule)
  - Booking information (seats, price)
  - Passenger list (if provided)
  - Total charter flights cost summary

#### Pricing Integration
Package pricing automatically includes charter flight costs:
```typescript
flightCost = sum(charterFlights.totalPrice)
totalCost = flightCost + hotelCost + transferCost + visaCost + mealsCost + extrasCost
finalPrice = (totalCost * marginPercent) - discount
```

### 3. Seat Inventory Management

When creating a package with charter flights:
1. System validates seat availability
2. Books requested number of seats
3. Decrements `availableSeats` on the flight
4. Creates `PackageFlightBooking` record
5. Updates package pricing automatically

**Atomicity**: If any flight booking fails during package creation, the entire operation is rolled back.

## Data Flow

### Creating a Package with Charter Flights

```
1. User selects charter flight from available flights
2. User specifies number of seats needed
3. CharterFlightSelector creates PackageFlightBooking object
4. Package creation triggers:
   - bookFlightSeats() for each charter flight
   - Validates seat availability
   - Decrements available seats
   - Saves package with flight bookings
5. Package pricing recalculated including flight costs
```

### Flight Availability

```
Active Flights (status === 'active')
  └─> Available Seats > 0
       └─> Shown in CharterFlightSelector
            └─> Can be booked in packages
```

## Usage Example

### Adding Charter Flights to Package

1. Navigate to **Create Package** page
2. In **Charter Flights** section, click **Add Charter Flight**
3. Select flight from dropdown (shows: flight number, route, available seats)
4. Review flight details:
   - Airline and aircraft type
   - Schedule and frequency
   - Price per seat
5. Enter number of seats to book
6. View total cost preview
7. Click **Book Flight**
8. Flight appears in package with booking details
9. Package pricing updates automatically

### Managing Charter Flights

1. Navigate to **Dashboard → Flights**
2. View all charter flights with:
   - Flight number and airline
   - Route information
   - Schedule and frequency
   - Seat availability
   - Price and status
3. Actions available:
   - **Add Flight**: Create new charter
   - **Edit**: Update flight details
   - **Delete**: Remove flight (only if not booked)
   - **Filter**: By status or search

## Database Relationships

```
Charter Flight (flights)
  ├─> id (UUID)
  └─> Used by: PackageFlightBooking.flightId

Package (packages)
  ├─> id (UUID)
  └─> charterFlights: PackageFlightBooking[]
       └─> flightId: references flights.id
```

## Mock Data

- **12 charter flights** generated with realistic routes:
  - Tashkent ↔ Dubai
  - Tashkent ↔ Istanbul
  - Samarkand ↔ Dubai
  - Bukhara ↔ Istanbul
  - And more...

- Packages now include 0-2 charter flight bookings per package

## API Actions

### Flights
- `GET /actions/flights` - List all flights
- `GET /actions/flights/:id` - Get flight details
- `POST /actions/flights` - Create flight
- `PUT /actions/flights/:id` - Update flight
- `DELETE /actions/flights/:id` - Delete flight
- `POST /actions/flights/:id/book` - Book seats

### Packages
- `GET /actions/packages/:id/flights` - Get package flight details
- Flight booking integrated into package create/update actions

## Navigation

New menu item added to sidebar:
- **Flights** (Plane icon)
- Route: `/dashboard/flights`
- Position: After Hotels, before Representatives

## Future Enhancements

1. **Flight Calendar**: Visual calendar showing flight schedule
2. **Seat Map**: Interactive seat selection for specific flights
3. **Booking Management**: Track individual passenger bookings across flights
4. **Revenue Analytics**: Flight utilization and profitability reports
5. **Overbooking Rules**: Configure overbooking thresholds
6. **Partner Sharing**: Sell seats to other tour operators
7. **Flight Alerts**: Notifications for low availability or schedule changes
8. **Multi-leg Flights**: Support for flights with stopovers

## Technical Notes

- All dates stored as ISO strings for consistency
- Flight days stored as enum array for type safety
- Seat availability tracked in real-time
- Pricing automatically recalculated on changes
- Zustand store for client-side state management
- Server-side validation with Zod schemas
- Mock data persists across sessions (in-memory)

## Files Modified/Created

### New Files
- `src/lib/schemas/flight.schema.ts`
- `src/lib/mock-data/flights.ts`
- `src/lib/stores/flights.store.ts`
- `src/app/actions/flights.actions.ts`
- `src/app/[locale]/dashboard/flights/page.tsx`
- `src/components/flights/flights-table.tsx`
- `src/components/flights/create-flight-dialog.tsx`
- `src/components/flights/index.ts`
- `src/components/packages/charter-flight-selector.tsx`
- `src/components/packages/package-flights-display.tsx`
- `src/components/packages/index.ts`

### Modified Files
- `src/lib/schemas/package.schema.ts` - Added charterFlights field
- `src/lib/mock-data/packages.ts` - Updated to use charter flights
- `src/app/actions/packages.actions.ts` - Added flight booking logic
- `src/components/app-sidebar.tsx` - Added Flights navigation
- `src/lib/stores/index.ts` - Exported flight store
- `src/lib/mock-data/index.ts` - Exported flight mock data
- `src/lib/schemas/index.ts` - Exported flight schemas

## Testing Checklist

- [x] Create new charter flight
- [x] View flight list with filters
- [x] Search flights by number/airline/route
- [x] Add charter flight to package
- [x] Seat availability decrements correctly
- [x] Package pricing includes flight costs
- [x] Multiple flights in single package
- [x] Flight details display in package view
- [x] Mock data generation works correctly
- [x] Navigation to flights page
- [x] TypeScript compilation passes