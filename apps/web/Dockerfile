# Build Stage
FROM node:22-alpine AS builder

# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Enable pnpm via corepack
RUN corepack enable && corepack prepare pnpm@11.5.1 --activate

# Copy manifest files
COPY package.json pnpm-lock.yaml ./

# Configure allowBuilds for pnpm 11 standalone Docker build (mirrors root pnpm-workspace.yaml)
RUN printf "packages:\n  - '.'\nallowBuilds:\n  '@parcel/watcher': true\n  '@swc/core': true\n  msw: true\n  sharp: true\n  unrs-resolver: false\n" > pnpm-workspace.yaml

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build the application
# Note: Next.js collects environment variables at build time for static generation.
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_DP_ID
ARG NEXT_PUBLIC_SEPAY_ACCOUNT_NUMBER
ARG NEXT_PUBLIC_BANK_CODE
ARG NEXT_PUBLIC_BANK_ACC
ARG NEXT_PUBLIC_ZALO_URL
ARG NEXT_PUBLIC_MESSENGER_URL
ARG NEXT_PUBLIC_BANK_NAME
ARG NEXT_PUBLIC_SENTRY_DSN

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_DP_ID=$NEXT_PUBLIC_DP_ID
ENV NEXT_PUBLIC_SEPAY_ACCOUNT_NUMBER=$NEXT_PUBLIC_SEPAY_ACCOUNT_NUMBER
ENV NEXT_PUBLIC_BANK_CODE=$NEXT_PUBLIC_BANK_CODE
ENV NEXT_PUBLIC_BANK_ACC=$NEXT_PUBLIC_BANK_ACC
ENV NEXT_PUBLIC_BANK_NAME=$NEXT_PUBLIC_BANK_NAME
ENV NEXT_PUBLIC_ZALO_URL=$NEXT_PUBLIC_ZALO_URL
ENV NEXT_PUBLIC_MESSENGER_URL=$NEXT_PUBLIC_MESSENGER_URL
ENV NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN

RUN pnpm build

# Production Stage
# sharp is pinned to 0.34.x (pnpm overrides): from 0.35 its Alpine x64 binary refuses CPUs
# without x86-64-v2, the production VPS is one, and Next then serves unresized originals.
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Don't run as root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy public folder
COPY --from=builder /app/public ./public

# Set permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
