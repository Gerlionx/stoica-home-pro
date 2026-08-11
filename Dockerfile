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
# Sharp native bindings for EXIF-safe image uploads (media.server.ts)
COPY --from=builder --chown=stoica:stoica /app/node_modules/sharp ./node_modules/sharp
COPY --from=builder --chown=stoica:stoica /app/node_modules/@img ./node_modules/@img
# Created (and chowned) here so a mounted volume at this path inherits the
# right ownership on first use — see src/lib/media.server.ts + docker-compose.yml
RUN mkdir -p /app/uploads && chown stoica:stoica /app/uploads

USER stoica
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
