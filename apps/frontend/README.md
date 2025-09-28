# Tour CRM - Frontend

CRM система для туристической компании - Frontend приложение

## Технологии

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Package Manager:** Bun
- **Linting:** ESLint + Prettier

## Структура проекта

```
frontend/
├── src/
│   ├── app/          # Next.js App Router
│   ├── components/   # React компоненты
│   ├── lib/          # Утилиты, helpers, stores
│   └── types/        # TypeScript типы
├── public/           # Статические файлы
└── ...config files
```

## Разработка

```bash
# Установка зависимостей
bun install

# Запуск dev сервера
bun run dev

# Сборка для production
bun run build

# Запуск production сборки
bun run start

# Линтинг
bun run lint

# Форматирование кода
bun run format
```

## Открыть в браузере

http://localhost:3000