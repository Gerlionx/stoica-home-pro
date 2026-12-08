# Stoica Home Services — preview / self-hosted Node runtime
FROM oven/bun:1.3.14-alpine AS deps
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

FROM oven/bun:1.3.14-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
ENV NITRO_HOST=0.0.0.0
ENV NITRO_PORT=3000

RUN addgroup -S stoica && adduser -S stoica -G stoica
COPY --from=builder --chown=stoica:stoica /app/.output ./.output
# Full node_modules so entrypoint can run drizzle-kit push (Epic-style migrate-on-start)
COPY --from=builder --chown=stoica:stoica /app/node_modules ./node_modules
COPY --from=builder --chown=stoica:stoica /app/drizzle.config.ts ./drizzle.config.ts
COPY --from=builder --chown=stoica:stoica /app/src/db ./src/db
COPY --from=builder --chown=stoica:stoica /app/package.json ./package.json
COPY scripts/db-migrate.mjs /app/scripts/db-migrate.mjs
COPY deploy/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
# Created (and chowned) here so a mounted volume at this path inherits the
# right ownership on first use — see src/lib/media.server.ts + docker-compose.yml
RUN mkdir -p /app/uploads /app/scripts \
  && chmod +x /usr/local/bin/docker-entrypoint.sh \
  && chown -R stoica:stoica /app/uploads /app/scripts

USER stoica
EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["node", ".output/server/index.mjs"]
