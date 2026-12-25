# syntax=docker/dockerfile:1.7
# Multi-stage Dockerfile for the Medusa backend (built from monorepo root).
# Build with: docker build -f apps/backend/Dockerfile -t smartpowerdeals-backend .

FROM node:20-alpine AS base
ENV PNPM_HOME=/usr/local/share/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable && corepack prepare pnpm@10.16.1 --activate
RUN apk add --no-cache python3 make g++ libc6-compat curl


FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json .npmrc ./
COPY apps/backend/package.json ./apps/backend/
COPY apps/storefront/package.json ./apps/storefront/
RUN pnpm fetch


FROM base AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /usr/local/share/pnpm /usr/local/share/pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json .npmrc ./
COPY apps/backend ./apps/backend
COPY apps/storefront/package.json ./apps/storefront/
RUN pnpm install --frozen-lockfile --offline
RUN cd apps/backend && pnpm build


FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

# Resolve runtime dependencies from the same workspace lockfile as the build.
# Installing the generated package in isolation can mix incompatible Medusa versions.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json ./apps/backend/
COPY apps/storefront/package.json ./apps/storefront/
RUN pnpm --filter @dtc/backend install --frozen-lockfile --prod --ignore-scripts
WORKDIR /app/apps/backend
COPY --from=build /app/apps/backend/.medusa/server ./

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=5 \
  CMD curl -fsS http://127.0.0.1:9000/health || exit 1

EXPOSE 9000

# Run pending migrations on each container start (idempotent), then boot the server.
CMD ["sh", "-c", "pnpm exec medusa db:migrate && pnpm exec medusa start"]
