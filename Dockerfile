# собираем тайпскрипт
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY tsconfig.json knexfile.js ./
COPY migrations ./migrations
COPY src ./src

ENV NODE_OPTIONS=--max-old-space-size=4096
RUN npm run build

# рантайм: только прод-зависимости и собранный dist
FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --omit=dev

COPY knexfile.js ./
COPY migrations ./migrations
COPY --from=builder /app/dist ./dist

# при старте гоняем миграции и поднимаем приложение
CMD ["sh", "-c", "npx knex migrate:latest && node dist/index.js"]
