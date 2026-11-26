# Тайный Санта — Web-лаборатория

Веб-приложение для проведения Тайного Санты в команде: без обязательной регистрации, с хранением данных в локальной SQLite, анимацией раскрытия пары, вишлистами и анонимным чатом между Сантой и получателем.

## Стек
- **Next.js 15 (App Router)** + **TypeScript**
- **Tailwind CSS v4** + **Framer Motion**
- **SQLite** через встроенный модуль **`node:sqlite`** (требуется **Node.js 22+**)

---

## Деплой через Docker (рекомендуется для DevOps)

База данных SQLite хранится в `/app/data/santa.db`, поэтому в `docker-compose.yml` примонтирован volume `./data:/app/data`. При пересборке или перезапуске контейнера данные сохраняются.

```bash
# Сборка и запуск (по умолчанию порт 3005 -> 3000)
docker compose up -d --build
```

Чтобы указать свой порт на хосте (если на сервере уже крутятся другие сайты):
```bash
APP_PORT=3010 docker compose up -d --build
```

### Пример конфига Nginx (reverse proxy)
```nginx
server {
    listen 80;
    server_name santa.example.com;

    location / {
        proxy_pass http://127.0.0.1:3005;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Локальный запуск без Docker

> Требуется **Node.js >= 22.13** (используется встроенный `node:sqlite`).

```bash
npm ci
npm run build
PORT=3005 npm run start
```
Для разработки:
```bash
npm run dev
```
