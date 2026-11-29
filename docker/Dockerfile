# syntax=docker/dockerfile:1

FROM node:22-slim AS base

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json* ./
COPY server/infrastructure/database/prisma ./server/infrastructure/database/prisma

RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
RUN npx --no-install prisma generate --schema=server/infrastructure/database/prisma/schema.prisma

# -----------------------------------------------------------------------------
# Development stage: Vite HMR middleware + tsx watch for backend hot reload
# -----------------------------------------------------------------------------
FROM base AS dev

ENV NODE_ENV=development
ENV DOCKER_WATCH=true
ENV CHOKIDAR_USEPOLLING=true
ENV WATCHPACK_POLLING=true

EXPOSE 3000

CMD ["sh", "-c", "npx --no-install prisma generate --schema=server/infrastructure/database/prisma/schema.prisma && npx --no-install prisma migrate deploy --schema=server/infrastructure/database/prisma/schema.prisma && npm run dev:watch"]

# -----------------------------------------------------------------------------
# Builder stage: builds client bundle (dist/) and server JS (dist-server/)
# -----------------------------------------------------------------------------
FROM base AS builder

COPY . .

RUN npm run build && npm run build:server

# -----------------------------------------------------------------------------
# Production dependencies stage: runtime-only packages + generated Prisma client
# -----------------------------------------------------------------------------
FROM node:22-slim AS prod-deps

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json* ./
COPY server/infrastructure/database/prisma ./server/infrastructure/database/prisma

RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev; fi
RUN npx --no-install prisma generate --schema=server/infrastructure/database/prisma/schema.prisma

# -----------------------------------------------------------------------------
# Production stage: compiled static client + compiled Node server
# -----------------------------------------------------------------------------
FROM node:22-slim AS prod

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production

COPY --from=prod-deps /app/package.json ./package.json
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-server ./dist-server
COPY --from=builder /app/server/infrastructure/database/prisma ./server/infrastructure/database/prisma

EXPOSE 3000

CMD ["sh", "-c", "npx --no-install prisma migrate deploy --schema=server/infrastructure/database/prisma/schema.prisma && node dist-server/server.js"]
