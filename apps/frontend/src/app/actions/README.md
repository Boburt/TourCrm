# Server Actions - Mock API

Эта директория содержит Next.js Server Actions, которые имитируют backend API используя fake data.

## Структура

```
actions/
├── auth.actions.ts           # Аутентификация
├── users.actions.ts          # Управление пользователями
├── clients.actions.ts        # Управление клиентами
├── bookings.actions.ts       # Управление бронированиями
├── hotels.actions.ts         # Управление отелями и номерами
├── guides.actions.ts         # Управление гидами
├── tours.actions.ts          # Управление турами
├── representatives.actions.ts # Управление представителями и инспекциями
├── dashboard.actions.ts      # Статистика и аналитика
└── index.ts                  # Экспорт всех actions
```

## Особенности

- ✅ **Server-side only:** Все actions помечены `"use server"`
- ✅ **Type-safe:** Полная типизация с TypeScript + Zod validation
- ✅ **Network delay simulation:** Имитация задержек сети (200-500ms)
- ✅ **Cache revalidation:** Автоматическая инвалидация Next.js cache
- ✅ **Error handling:** Консистентная обработка ошибок
- ✅ **Mock data:** Использование реалистичных fake данных

## Использование

### Аутентификация (auth.actions.ts)

```typescript
import { loginAction, logoutAction, checkAuthAction } from "@/app/actions";

// Login
const result = await loginAction({
  email: "admin@example.com",
  password: "password",
});
if (result.success) {
  const { user, token } = result.data;
}

// Logout
await logoutAction();

// Check auth
const authResult = await checkAuthAction(token);
```

### Клиенты (clients.actions.ts)

```typescript
import {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
  searchClients,
  getClientsBySegment,
} from "@/app/actions";

// Get all clients
const { data: clients } = await getClients();

// Get by ID
const { data: client } = await getClientById(id);

// Create
const result = await createClient({
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  phone: "+998901234567",
});

// Update
await updateClient({ id, firstName: "Jane" });

// Delete
await deleteClient(id);

// Search
const { data: results } = await searchClients("john");

// Get by segment
const { data: vipClients } = await getClientsBySegment("vip");
```

### Бронирования (bookings.actions.ts)

```typescript
import {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
  getBookingsByClient,
  getBookingsByStatus,
  getBookingsByDateRange,
} from "@/app/actions";

// Get all bookings
const { data: bookings } = await getBookings();

// Filter by status
const { data: confirmed } = await getBookingsByStatus("confirmed");

// Filter by date range
const { data: upcoming } = await getBookingsByDateRange(
  new Date("2025-01-01"),
  new Date("2025-12-31")
);
```

### Отели и номера (hotels.actions.ts)

```typescript
import {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
  getRooms,
  getRoomsByHotel,
  getAvailableRooms,
} from "@/app/actions";

// Get all hotels
const { data: hotels } = await getHotels();

// Get rooms by hotel
const { data: rooms } = await getRoomsByHotel(hotelId);

// Check availability
const { data: available } = await getAvailableRooms(
  hotelId,
  checkInDate,
  checkOutDate
);
```

### Гиды (guides.actions.ts)

```typescript
import {
  getGuides,
  getGuideById,
  getGuidesByLanguage,
  getAvailableGuides,
  getGuidesBySpecialization,
} from "@/app/actions";

// Get guides by language
const { data: englishGuides } = await getGuidesByLanguage("en");

// Get available guides
const { data: available } = await getAvailableGuides(new Date());

// Get by specialization
const { data: cultural } = await getGuidesBySpecialization("cultural");
```

### Туры (tours.actions.ts)

```typescript
import {
  getTours,
  getTourById,
  createTour,
  updateTour,
  getToursByStatus,
  getToursByGuide,
  addParticipantToTour,
} from "@/app/actions";

// Get tours by guide
const { data: guideTours } = await getToursByGuide(guideId);

// Add participant
await addParticipantToTour(tourId, participantId);
```

### Представители (representatives.actions.ts)

```typescript
import {
  getRepresentatives,
  getInspections,
  getInspectionsByRepresentative,
  getInspectionsByHotel,
  createInspection,
} from "@/app/actions";

// Get inspections by hotel
const { data: hotelInspections } = await getInspectionsByHotel(hotelId);

// Create inspection
const result = await createInspection({
  representativeId,
  hotelId,
  roomNumber: "101",
  status: "clean",
  rating: 5,
});
```

### Dashboard (dashboard.actions.ts)

```typescript
import {
  getDashboardStats,
  getRevenueChartData,
  getTopClients,
  getRecentActivity,
} from "@/app/actions";

// Get stats
const { data: stats } = await getDashboardStats();
// { clients: {...}, bookings: {...}, revenue: {...}, tours: {...} }

// Get revenue chart data
const { data: chartData } = await getRevenueChartData("month");

// Get top clients
const { data: topClients } = await getTopClients(10);

// Get recent activity
const { data: activity } = await getRecentActivity(20);
```

## Response Format

Все actions возвращают объект с консистентной структурой:

### Success Response

```typescript
{
  success: true,
  data: T // Типизированные данные
}
```

### Error Response

```typescript
{
  success: false,
  error: string // Сообщение об ошибке
}
```

## Миграция на реальный Backend

Когда backend будет готов, просто замените имплементацию actions на реальные API calls:

```typescript
// До (mock)
export async function getClients() {
  await delay(300);
  return { success: true, data: clients };
}

// После (real API)
export async function getClients() {
  const response = await fetch("/api/clients");
  const data = await response.json();
  return { success: true, data };
}
```

Zod schemas и типы остаются неизменными! ✅
