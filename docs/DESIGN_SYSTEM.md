# Design System - Tour CRM

> **Версия:** 1.0
> **Дата создания:** 28 сентября 2025
> **Статус:** Базовая версия

## Содержание

- [Цветовая палитра](#цветовая-палитра)
- [Типографика](#типографика)
- [Spacing и Layout](#spacing-и-layout)
- [Компоненты](#компоненты)
- [Иконки](#иконки)
- [Темы](#темы)

---

## Цветовая палитра

### Light Theme

#### Primary Colors
```css
--primary-50: hsl(222, 47%, 97%)
--primary-100: hsl(222, 47%, 92%)
--primary-200: hsl(222, 47%, 84%)
--primary-300: hsl(222, 47%, 71%)
--primary-400: hsl(222, 47%, 55%)
--primary-500: hsl(222, 47%, 41%)  /* Main primary */
--primary-600: hsl(222, 47%, 33%)
--primary-700: hsl(222, 47%, 27%)
--primary-800: hsl(222, 47%, 23%)
--primary-900: hsl(222, 47%, 20%)
```

#### Neutral Colors (Gray)
```css
--neutral-50: hsl(210, 20%, 98%)
--neutral-100: hsl(210, 20%, 95%)
--neutral-200: hsl(210, 20%, 90%)
--neutral-300: hsl(210, 20%, 80%)
--neutral-400: hsl(210, 20%, 60%)
--neutral-500: hsl(210, 20%, 45%)
--neutral-600: hsl(210, 20%, 35%)
--neutral-700: hsl(210, 20%, 25%)
--neutral-800: hsl(210, 20%, 15%)
--neutral-900: hsl(210, 20%, 10%)
```

#### Semantic Colors
```css
/* Success */
--success-50: hsl(142, 76%, 96%)
--success-500: hsl(142, 76%, 36%)
--success-600: hsl(142, 76%, 30%)

/* Warning */
--warning-50: hsl(38, 92%, 96%)
--warning-500: hsl(38, 92%, 50%)
--warning-600: hsl(38, 92%, 40%)

/* Error */
--error-50: hsl(0, 86%, 97%)
--error-500: hsl(0, 86%, 51%)
--error-600: hsl(0, 86%, 41%)

/* Info */
--info-50: hsl(199, 89%, 96%)
--info-500: hsl(199, 89%, 48%)
--info-600: hsl(199, 89%, 38%)
```

#### Background & Surface
```css
--background: hsl(0, 0%, 100%)        /* #FFFFFF */
--surface: hsl(0, 0%, 98%)            /* #FAFAFA */
--surface-hover: hsl(0, 0%, 96%)      /* #F5F5F5 */
--border: hsl(210, 20%, 90%)          /* #E5E7EB */
--border-strong: hsl(210, 20%, 80%)   /* #D1D5DB */
```

#### Text Colors
```css
--text-primary: hsl(210, 20%, 10%)    /* Main text */
--text-secondary: hsl(210, 20%, 35%)  /* Secondary text */
--text-tertiary: hsl(210, 20%, 60%)   /* Disabled/placeholder */
--text-inverse: hsl(0, 0%, 100%)      /* On dark backgrounds */
```

### Dark Theme

#### Background & Surface
```css
--background: hsl(222, 47%, 8%)       /* #0A0F1C */
--surface: hsl(222, 47%, 11%)         /* #0F1629 */
--surface-hover: hsl(222, 47%, 14%)   /* #141D35 */
--border: hsl(222, 47%, 18%)          /* #1A2642 */
--border-strong: hsl(222, 47%, 25%)   /* #27355D */
```

#### Text Colors (Dark)
```css
--text-primary: hsl(210, 20%, 98%)    /* Main text */
--text-secondary: hsl(210, 20%, 80%)  /* Secondary text */
--text-tertiary: hsl(210, 20%, 60%)   /* Disabled/placeholder */
--text-inverse: hsl(210, 20%, 10%)    /* On light backgrounds */
```

**Primary/Semantic colors остаются теми же** для обеих тем, меняется только яркость фона.

---

## Типографика

### Font Family
```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
```

### Font Sizes
```css
--text-xs: 0.75rem;      /* 12px */
--text-sm: 0.875rem;     /* 14px */
--text-base: 1rem;       /* 16px */
--text-lg: 1.125rem;     /* 18px */
--text-xl: 1.25rem;      /* 20px */
--text-2xl: 1.5rem;      /* 24px */
--text-3xl: 1.875rem;    /* 30px */
--text-4xl: 2.25rem;     /* 36px */
--text-5xl: 3rem;        /* 48px */
```

### Font Weights
```css
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Line Heights
```css
--leading-none: 1;
--leading-tight: 1.25;
--leading-snug: 1.375;
--leading-normal: 1.5;
--leading-relaxed: 1.625;
--leading-loose: 2;
```

### Typography Scale

#### Headings
```css
h1 {
  font-size: var(--text-4xl);    /* 36px */
  font-weight: var(--font-bold);
  line-height: var(--leading-tight);
  letter-spacing: -0.02em;
}

h2 {
  font-size: var(--text-3xl);    /* 30px */
  font-weight: var(--font-bold);
  line-height: var(--leading-tight);
  letter-spacing: -0.01em;
}

h3 {
  font-size: var(--text-2xl);    /* 24px */
  font-weight: var(--font-semibold);
  line-height: var(--leading-snug);
}

h4 {
  font-size: var(--text-xl);     /* 20px */
  font-weight: var(--font-semibold);
  line-height: var(--leading-snug);
}

h5 {
  font-size: var(--text-lg);     /* 18px */
  font-weight: var(--font-medium);
  line-height: var(--leading-normal);
}

h6 {
  font-size: var(--text-base);   /* 16px */
  font-weight: var(--font-medium);
  line-height: var(--leading-normal);
}
```

#### Body Text
```css
body {
  font-size: var(--text-base);   /* 16px */
  font-weight: var(--font-normal);
  line-height: var(--leading-normal);
}

.text-small {
  font-size: var(--text-sm);     /* 14px */
  line-height: var(--leading-normal);
}

.text-tiny {
  font-size: var(--text-xs);     /* 12px */
  line-height: var(--leading-normal);
}
```

---

## Spacing и Layout

### Spacing Scale
```css
--space-0: 0;
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
--space-24: 6rem;     /* 96px */
```

### Border Radius
```css
--radius-none: 0;
--radius-sm: 0.25rem;    /* 4px */
--radius-base: 0.5rem;   /* 8px */
--radius-md: 0.75rem;    /* 12px */
--radius-lg: 1rem;       /* 16px */
--radius-xl: 1.5rem;     /* 24px */
--radius-full: 9999px;   /* Полный круг */
```

### Shadows
```css
--shadow-xs: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-sm: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
--shadow-base: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
--shadow-md: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
--shadow-lg: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
--shadow-xl: 0 25px 50px -12px rgb(0 0 0 / 0.25);
```

### Container Widths
```css
--container-xs: 20rem;     /* 320px */
--container-sm: 24rem;     /* 384px */
--container-md: 28rem;     /* 448px */
--container-lg: 32rem;     /* 512px */
--container-xl: 36rem;     /* 576px */
--container-2xl: 42rem;    /* 672px */
--container-3xl: 48rem;    /* 768px */
--container-4xl: 56rem;    /* 896px */
--container-5xl: 64rem;    /* 1024px */
--container-6xl: 72rem;    /* 1152px */
--container-7xl: 80rem;    /* 1280px */
```

### Grid System
```css
/* 12-column grid */
--grid-columns: 12;
--grid-gap: var(--space-6);  /* 24px */

/* Breakpoints */
--breakpoint-sm: 640px;
--breakpoint-md: 768px;
--breakpoint-lg: 1024px;
--breakpoint-xl: 1280px;
--breakpoint-2xl: 1536px;
```

---

## Компоненты

### Buttons

#### Button Sizes
```css
/* Small */
.btn-sm {
  height: 2rem;           /* 32px */
  padding: 0 0.75rem;     /* 12px */
  font-size: 0.875rem;    /* 14px */
  border-radius: var(--radius-base);
}

/* Base */
.btn-base {
  height: 2.5rem;         /* 40px */
  padding: 0 1rem;        /* 16px */
  font-size: 1rem;        /* 16px */
  border-radius: var(--radius-base);
}

/* Large */
.btn-lg {
  height: 3rem;           /* 48px */
  padding: 0 1.5rem;      /* 24px */
  font-size: 1.125rem;    /* 18px */
  border-radius: var(--radius-md);
}
```

#### Button Variants
- **Primary:** `bg-primary-500`, `text-white`, hover: `bg-primary-600`
- **Secondary:** `bg-neutral-200`, `text-neutral-900`, hover: `bg-neutral-300`
- **Outline:** `border-2`, `border-primary-500`, `text-primary-500`, hover: `bg-primary-50`
- **Ghost:** `text-primary-500`, hover: `bg-primary-50`
- **Danger:** `bg-error-500`, `text-white`, hover: `bg-error-600`

### Inputs

#### Input Sizes
```css
/* Small */
.input-sm {
  height: 2rem;           /* 32px */
  padding: 0 0.75rem;     /* 12px */
  font-size: 0.875rem;    /* 14px */
}

/* Base */
.input-base {
  height: 2.5rem;         /* 40px */
  padding: 0 1rem;        /* 16px */
  font-size: 1rem;        /* 16px */
}

/* Large */
.input-lg {
  height: 3rem;           /* 48px */
  padding: 0 1.25rem;     /* 20px */
  font-size: 1.125rem;    /* 18px */
}
```

#### Input States
- **Default:** `border-neutral-300`, `bg-white`
- **Focus:** `border-primary-500`, `ring-2`, `ring-primary-100`
- **Error:** `border-error-500`, `ring-2`, `ring-error-100`
- **Disabled:** `bg-neutral-100`, `text-neutral-400`, `cursor-not-allowed`

### Cards
```css
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
}

.card:hover {
  box-shadow: var(--shadow-md);
}
```

### Badges
```css
/* Small */
.badge-sm {
  height: 1.25rem;        /* 20px */
  padding: 0 0.5rem;      /* 8px */
  font-size: 0.75rem;     /* 12px */
  border-radius: var(--radius-full);
}

/* Base */
.badge-base {
  height: 1.5rem;         /* 24px */
  padding: 0 0.75rem;     /* 12px */
  font-size: 0.875rem;    /* 14px */
  border-radius: var(--radius-full);
}
```

#### Badge Variants
- **Default:** `bg-neutral-100`, `text-neutral-700`
- **Primary:** `bg-primary-100`, `text-primary-700`
- **Success:** `bg-success-100`, `text-success-700`
- **Warning:** `bg-warning-100`, `text-warning-700`
- **Error:** `bg-error-100`, `text-error-700`

### Tables
```css
.table {
  width: 100%;
  border-collapse: collapse;
}

.table th {
  padding: var(--space-3) var(--space-4);
  text-align: left;
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  border-bottom: 2px solid var(--border);
}

.table td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--border);
}

.table tr:hover {
  background: var(--surface-hover);
}
```

### Modals
```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal-content {
  background: var(--background);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  max-width: var(--container-md);
  padding: var(--space-6);
}
```

---

## Иконки

### Icon Sizes
```css
--icon-xs: 1rem;      /* 16px */
--icon-sm: 1.25rem;   /* 20px */
--icon-base: 1.5rem;  /* 24px */
--icon-lg: 2rem;      /* 32px */
--icon-xl: 2.5rem;    /* 40px */
--icon-2xl: 3rem;     /* 48px */
```

### Библиотека
**lucide-react** - используется во всем проекте для консистентности

### Основные иконки
- **Navigation:** Menu, X, ChevronLeft, ChevronRight, Home, Settings
- **Actions:** Plus, Edit, Trash2, Save, Download, Upload, Search
- **Status:** Check, AlertCircle, Info, XCircle, CheckCircle
- **Business:** Users, User, Calendar, CreditCard, DollarSign, TrendingUp
- **Communication:** Mail, Phone, MessageSquare, Bell

---

## Темы

### Theme Switching
Используется **next-themes** для переключения между light/dark mode.

```typescript
import { useTheme } from 'next-themes'

const { theme, setTheme } = useTheme()
```

### CSS Variables
Все цвета определены через CSS variables в `globals.css`:

```css
@layer base {
  :root {
    /* Light theme variables */
  }

  .dark {
    /* Dark theme variables */
  }
}
```

### Automatic Theme Detection
По умолчанию тема определяется из системных настроек пользователя (`system`).

---

## Accessibility Guidelines

### Color Contrast
Все цветовые комбинации соответствуют **WCAG 2.1 Level AA**:
- Текст: минимум 4.5:1 contrast ratio
- Крупный текст (18px+): минимум 3:1 contrast ratio
- UI компоненты: минимум 3:1 contrast ratio

### Focus States
Все интерактивные элементы имеют видимые focus states:
```css
:focus-visible {
  outline: 2px solid var(--primary-500);
  outline-offset: 2px;
}
```

### Keyboard Navigation
- Tab order логичен и последователен
- Модалы ловят focus при открытии
- Escape закрывает модалы и dropdown

---

## Responsive Design

### Mobile First Approach
Все компоненты проектируются сначала для мобильных устройств.

### Breakpoints
```css
/* Mobile: 0-639px (default) */

@media (min-width: 640px) {  /* sm */
  /* Tablets */
}

@media (min-width: 768px) {  /* md */
  /* Small laptops */
}

@media (min-width: 1024px) { /* lg */
  /* Desktops */
}

@media (min-width: 1280px) { /* xl */
  /* Large desktops */
}

@media (min-width: 1536px) { /* 2xl */
  /* Extra large screens */
}
```

---

## Animation & Transitions

### Durations
```css
--duration-fast: 150ms;
--duration-base: 250ms;
--duration-slow: 350ms;
```

### Easing Functions
```css
--ease-linear: linear;
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
```

### Common Transitions
```css
.transition-base {
  transition: all var(--duration-base) var(--ease-in-out);
}

.transition-colors {
  transition: color, background-color, border-color var(--duration-base) var(--ease-in-out);
}

.transition-transform {
  transition: transform var(--duration-base) var(--ease-in-out);
}
```

---

## Usage Examples

### Button Component
```tsx
import { Button } from '@/components/ui/button'

<Button variant="primary" size="base">
  Click me
</Button>
```

### Card Component
```tsx
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

<Card>
  <CardHeader>
    <CardTitle>Dashboard</CardTitle>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
</Card>
```

### Input Component
```tsx
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

<div className="space-y-2">
  <Label htmlFor="email">Email</Label>
  <Input id="email" type="email" placeholder="you@example.com" />
</div>
```

---

## Design Tokens Export

Все design tokens экспортируются в:
- **CSS:** `src/app/globals.css` (CSS variables)
- **Tailwind:** `tailwind.config.ts` (Tailwind theme)
- **TypeScript:** `src/lib/design-tokens.ts` (для JS usage)

---

## Changelog

### Version 1.0 (28 сентября 2025)
- Базовая цветовая палитра (light + dark)
- Типографическая шкала
- Spacing и layout system
- Базовые компоненты (buttons, inputs, cards, badges, tables)
- Accessibility guidelines
- Responsive breakpoints
- Animation tokens

---

## Следующие шаги

1. Создать Figma UI Kit на основе этого Design System
2. Добавить дополнительные компоненты (Tabs, Accordion, Toast, etc.)
3. Создать Storybook для визуализации всех компонентов
4. Добавить анимации для micro-interactions

---

*Документ создан: 28 сентября 2025*
*Следующий review: После Sprint 2*