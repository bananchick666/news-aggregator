# Сводка - Агрегатор IT-новостей

Собирает новости из 15+ IT-источников, группирует одинаковые новости.

## Возможности
- Парсинг RSS-лент каждые 30 минут
- Умная дедупликация (алгоритм Левенштейна)
- Поиск и фильтрация по источникам
- Адаптивный дизайн
- Бесконечный скролл

## Технологии
- Backend: Node.js, Express, TypeScript
- Frontend: React
- Алгоритм: Расстояние Левенштейна

## Источники (15)
Habr, Tproger, Dev.by, OpenNet, Xakep, IT Week, CNews, 3DNews, ServerNews, N+1, gHacks, TechCrunch, TNW, Wired, Ars Technica

## Запуск

### Бэкенд
cd backend
npm install
npm run dev

### Фронтенд
Открыть http://localhost:5000 после запуска бэкенда

## ⚡ Быстрый запуск (Windows)

1. Скачай проект (Code → Download ZIP)
2. Распакуй
3. Дважды кликни по `news.bat`

Сервер запустится автоматически и откроется браузер.