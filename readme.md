# Wildberries Box Tariffs Collector

Микросервис для автоматического сбора, хранения и синхронизации данных о тарифах на короба Wildberries с экспортом в Google Sheets.

## 🛠️ Технологический стек

- **Runtime**: Node.js 20+
- **Язык**: TypeScript 5+
- **База данных**: PostgreSQL 15+
- **Query Builder**: Knex.js
- **Планировщик**: node-cron
- **HTTP-клиент**: axios
- **Google API**: googleapis
- **Контейнеризация**: Docker + Docker Compose

## 📦 Возможности

- ✅ Автоматический сбор тарифов с Wildberries API (настраиваемое расписание)
- ✅ Хранение истории тарифов в PostgreSQL
- ✅ UPSERT логика для обновления данных без дублирования
- ✅ Экспорт в неограниченное количество Google Sheets
- ✅ Сортировка данных по коэффициенту доставки
- ✅ Парсинг чисел в русском формате ("11,2" → 11.2)
- ✅ Полная контейнеризация с Docker
- ✅ Автоматическое применение миграций при старте

## 🚀 Быстрый старт

### Предварительные требования

- Docker 24+
- Docker Compose v2+
- Wildberries API ключ
- (Опционально) Google Service Account для экспорта в Sheets

### 1. Клонирование и настройка

```bash
git clone <repository-url>
cd btlz-wb-test
```

### 2. Настройка переменных окружения

```bash
cp .env.example .env
```

Отредактируйте `.env` и укажите:
- `WB_API_KEY` - ваш API ключ Wildberries
- `POSTGRES_PASSWORD` - пароль для БД
- `GOOGLE_SHEETS_IDS` - ID таблиц через запятую (опционально)

### 3. Настройка Google Sheets (опционально)

Если нужен экспорт в Google Sheets:

**Подробная инструкция**: См. [GOOGLE_SHEETS_SETUP.md](GOOGLE_SHEETS_SETUP.md)

**Краткая версия**:
1. Создайте Service Account в Google Cloud Console
2. Скачайте JSON ключ и сохраните как `config/google-credentials.json`
3. Создайте Google Sheets таблицы с листом `stocks_coefs`
4. Предоставьте Service Account доступ Editor к таблицам
5. Добавьте ID таблиц в `.env`:
   ```bash
   GOOGLE_CREDENTIALS_PATH=./config/google-credentials.json
   GOOGLE_SHEETS_IDS=spreadsheet_id_1,spreadsheet_id_2
   ```

### 4. Запуск

```bash
# Запуск всех сервисов
docker compose up --build

# Или только база данных для разработки
docker compose up -d postgres
npm install
npm run dev
```

## 📊 Структура базы данных

### Таблица `warehouses`
- `id` - первичный ключ
- `warehouse_name` - название склада (уникальное)
- `geo_name` - географический округ
- `created_at`, `updated_at` - временные метки

### Таблица `box_tariffs`
- `id` - первичный ключ
- `warehouse_id` - внешний ключ на warehouses
- `date` - дата тарифа
- `box_delivery_base`, `box_delivery_coef`, `box_delivery_liter` - доставка со склада
- `box_delivery_marketplace_*` - доставка FBS
- `box_storage_*` - хранение
- `fetched_at` - время получения данных
- Уникальный индекс: `(warehouse_id, date)`

## 🔧 Конфигурация

### Переменные окружения

| Переменная | Описание | По умолчанию |
|-----------|----------|--------------|
| `WB_API_KEY` | API ключ Wildberries | - |
| `WB_API_BASE` | Base URL WB API | https://common-api.wildberries.ru |
| `COLLECT_CRON` | Расписание сбора | `0 * * * *` (каждый час) |
| `EXPORT_CRON` | Расписание экспорта | `*/30 * * * *` (каждые 30 мин) |
| `TZ` | Часовой пояс | Europe/Moscow |
| `GOOGLE_CREDENTIALS_PATH` | Путь к credentials | ./config/google-credentials.json |
| `GOOGLE_SHEETS_IDS` | ID таблиц через запятую | - |

### Cron выражения

- `0 * * * *` - каждый час в 00 минут
- `*/30 * * * *` - каждые 30 минут
- `0 */2 * * *` - каждые 2 часа
- `0 9 * * *` - каждый день в 9:00

## 🗂️ Структура проекта

```
btlz-wb-test/
├── src/
│   ├── app.ts                      # Точка входа
│   ├── config/
│   │   ├── env/env.ts              # Валидация env переменных
│   │   └── knex/knexfile.ts        # Knex конфигурация
│   ├── services/
│   │   ├── wb-api.service.ts       # Клиент WB API
│   │   ├── tariff.service.ts       # Логика работы с тарифами
│   │   ├── google-sheets.service.ts # Экспорт в Google Sheets
│   │   └── scheduler.service.ts    # Планировщик задач
│   ├── postgres/
│   │   └── migrations/             # Миграции БД
│   ├── types/
│   │   ├── wb-api.d.ts             # Типы WB API
│   │   └── tariff.d.ts             # Внутренние типы
│   └── utils/
│       ├── logger.ts               # Логирование
│       └── parse-utils.ts          # Парсинг чисел
├── config/
│   ├── google-credentials.example.json
│   └── README.md
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── README.md
```

## 📝 Команды для разработки

```bash
# Установка зависимостей
npm install

# Разработка (с hot-reload)
npm run dev

# Сборка TypeScript
npm run build

# Запуск production версии
npm run start

# Миграции (для локальной разработки)
npm run knex:dev migrate:latest
npm run knex:dev migrate:make <migration_name>
```

## 🐳 Docker команды

```bash
# Запуск всех сервисов
docker compose up --build

# Запуск в фоне
docker compose up -d --build

# Просмотр логов
docker compose logs -f app

# Остановка
docker compose down

# Полная очистка (включая volumes)
docker compose down --volumes --rmi local

# Подключение к БД
docker compose exec postgres psql -U postgres -d postgres
```

## 🧪 Проверка работы

### 1. Проверка сбора данных

```sql
-- Подключиться к БД
docker compose exec postgres psql -U postgres -d postgres

-- Проверить склады
SELECT * FROM warehouses;

-- Проверить последние тарифы
SELECT 
    w.warehouse_name,
    bt.date,
    bt.box_delivery_coef,
    bt.fetched_at
FROM box_tariffs bt
JOIN warehouses w ON bt.warehouse_id = w.id
ORDER BY bt.fetched_at DESC
LIMIT 10;
```

### 2. Проверка Google Sheets

Откройте вашу таблицу и проверьте лист `stocks_coefs` - данные должны быть отсортированы по коэффициенту доставки.

---

**Примечание**: Не коммитьте файлы `.env` и `config/google-credentials.json` в репозиторий!
