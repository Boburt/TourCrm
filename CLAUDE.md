# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Tour CRM is a CRM system for tourism companies that rent entire hotels or blocks of rooms. Built with Next.js 15 (App Router), TypeScript, and currently uses mock data via Server Actions to simulate a backend API.

**Project Status:** MVP Phase 1 - Sprint 2 completed (Dashboard & Navigation Layout). Currently using mock data with Server Actions instead of real backend.

## Common Commands

### Development
```bash
cd apps/frontend
bun dev              # Start dev server at http://localhost:3000
bun run build        # Build for production
bun start            # Start production server
bun run lint         # Run ESLint
bun run format       # Format code with Prettier
```

### Package Manager
- **Use Bun** (not npm or yarn) for all package operations
- All dependencies are in `apps/frontend/package.json`

## Architecture

### Project Structure
```
apps/frontend/src/
├── app/
│   ├── [locale]/              # Internationalized routes (ru, en, uz)
│   │   ├── dashboard/         # Protected dashboard pages
│   │   ├── login/             # Public auth pages
│   │   └── layout.tsx         # Locale-specific layout
│   ├── actions/               # Next.js Server Actions (mock API)
│   ├── layout.tsx             # Root layout
│   └── globals.css
├── components/
│   ├── ui/                    # Shadcn UI components (DO NOT EDIT MANUALLY)
│   ├── app-sidebar.tsx        # Main navigation sidebar
│   ├── data-table.tsx         # Reusable data table component
│   └── [domain]/              # Domain-specific components (clients, bookings, etc.)
├── lib/
│   ├── stores/                # Zustand state management
│   ├── schemas/               # Zod validation schemas
│   ├── i18n/                  # next-intl configuration
│   ├── mock-data/             # Fake data generators
│   └── utils.ts               # Utility functions
├── hooks/                     # Custom React hooks
└── middleware.ts              # Auth + i18n middleware
```

### Key Technologies & Patterns

**Framework & Language:**
- Next.js 15.5.4 with App Router (RSC enabled)
- TypeScript 5.9.2 in strict mode
- Path alias: `@/*` → `src/*`

**Styling:**
- Tailwind CSS 4.1.13 with CSS variables for theming
- Shadcn UI (New York style) - installed in `src/components/ui/`
- Dark mode via `next-themes` with class-based strategy
- Use `cn()` utility from `@/lib/utils` for conditional classes

**State Management:**
- Zustand 5.0.8 with persist middleware for localStorage
- Store pattern: Each domain has its own store (auth, clients, employees, etc.)
- All stores in `src/lib/stores/` and exported via `src/lib/stores/index.ts`

**Internationalization (i18n):**
- next-intl 4.3.9 with route-based locales: `/ru/`, `/en/`, `/uz/`
- Default locale: Russian (`ru`)
- Middleware handles locale detection and auth redirects
- Locale prefix: `always` (all routes are prefixed)

**Forms & Validation:**
- React Hook Form 7.63.0 + Zod 4.1.11
- Schemas in `src/lib/schemas/` with `.schema.ts` suffix
- Shadcn UI Form components for consistent form UI
- Pattern: Define Zod schema → infer TypeScript types → use with `@hookform/resolvers`

**Data Fetching (Current - Mock):**
- Server Actions in `src/app/actions/` simulate backend API
- All actions marked with `"use server"`
- Consistent response format: `{ success: boolean, data?: T, error?: string }`
- Network delay simulation (200-500ms) via `delay()` utility
- Mock data generated with `@faker-js/faker`
- **IMPORTANT:** When backend is ready, only action implementations need to change - schemas and types remain the same

**UI Components:**
- Shadcn UI components installed via CLI: `bunx shadcn@latest add [component]`
- DO NOT manually edit files in `src/components/ui/`
- Lucide React for icons
- Recharts 3.2.1 for charts/graphs

**Authentication Flow:**
- Middleware checks for `tour-crm-auth-token` cookie
- Public pages: `/login`, `/register`
- Redirects unauthenticated users to `/{locale}/login?redirect={original-path}`
- Auth state managed via Zustand `useAuthStore`

## Development Guidelines

### Server Actions Pattern
All data operations currently use Server Actions. When creating new actions:

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { delay } from "@/lib/utils";
import { someSchema } from "@/lib/schemas/something.schema";

export async function getSomething() {
  await delay(300); // Simulate network
  return { success: true, data: mockData };
}

export async function createSomething(data: unknown) {
  const validated = someSchema.parse(data);
  await delay(400);
  // Mock implementation
  revalidatePath("/dashboard/something");
  return { success: true, data: newItem };
}
```

See `src/app/actions/README.md` for detailed patterns and examples.

### Internationalization Pattern
```typescript
// In Server Components
import { getTranslations } from "next-intl/server";

const t = await getTranslations("namespace");
return <h1>{t("title")}</h1>;

// In Client Components
"use client";
import { useTranslations } from "next-intl";

const t = useTranslations("namespace");
```

Currently, translation messages are managed via `src/lib/i18n/dev-tools.ts` for development.

### State Management Pattern
```typescript
// Define store
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SomeState {
  items: Item[];
  addItem: (item: Item) => void;
}

export const useSomeStore = create<SomeState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) => set((state) => ({
        items: [...state.items, item]
      })),
    }),
    { name: "tour-crm-something" }
  )
);
```

### Schema & Type Pattern
```typescript
// schema file
import { z } from "zod";

export const itemSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  // ...
});

export type Item = z.infer<typeof itemSchema>;
```

### Component File Organization
- Server Components: Default export, no `"use client"`
- Client Components: Must have `"use client"` directive at top
- Shared types: Define in schema files, not component files
- Mock data: Use utilities from `src/lib/faker/` or `src/lib/mock-data/`

## Important Constraints

### DO NOT:
1. **Edit Shadcn UI components** in `src/components/ui/` directly - regenerate via CLI instead
2. **Use npm or yarn** - Bun is the package manager
3. **Hardcode URLs** - use environment variables and Next.js routing
4. **Skip Zod validation** in Server Actions - always validate input
5. **Create duplicate stores** - check `src/lib/stores/index.ts` first
6. **Ignore i18n** - all user-facing strings must use `next-intl`

### DO:
1. **Follow the monorepo structure** - everything is in `apps/frontend/`
2. **Use TypeScript strict mode** - no `any` without explicit reason
3. **Leverage Server Components** - use Client Components only when needed (interactivity, hooks, browser APIs)
4. **Revalidate cache** - call `revalidatePath()` or `revalidateTag()` after mutations
5. **Use mock data helpers** - utilities in `src/lib/faker/` and `src/lib/mock-data/`
6. **Keep Server Actions in `src/app/actions/`** - maintain consistent location
7. **Export all actions** - via `src/app/actions/index.ts` for easy imports

## Key Files Reference

- **Configuration:** `apps/frontend/next.config.ts`, `tailwind.config.ts`, `tsconfig.json`, `components.json`
- **Middleware:** `src/middleware.ts` (auth + i18n routing)
- **Root Layout:** `src/app/layout.tsx` (theme provider, fonts)
- **Locale Layout:** `src/app/[locale]/layout.tsx` (i18n provider, sidebar)
- **Schemas:** `src/lib/schemas/*.schema.ts` (Zod schemas + TypeScript types)
- **Stores:** `src/lib/stores/*.store.ts` (Zustand state)
- **Mock API:** `src/app/actions/*.actions.ts` (Server Actions)
- **i18n Config:** `src/lib/i18n/config.ts`, `src/lib/i18n/request.ts`

## Migration Notes

**When Real Backend is Available:**
1. Replace Server Action implementations with real API calls (fetch/axios)
2. Keep all Zod schemas and TypeScript types unchanged
3. Update error handling to match backend response format
4. Remove mock data generators and delay simulations
5. Add proper error boundaries and loading states

## Reference Documentation

- Implementation Plan: `docs/IMPLEMENTATION_PLAN.md` (Russian) - Sprint progress and roadmap
- Design System: `docs/DESIGN_SYSTEM.md` - Color palette, typography, components
- PRD: `docs/PRD Tour company text format.txt` - Full product requirements
- Server Actions: `src/app/actions/README.md` - Detailed mock API documentation
