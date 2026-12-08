#!/bin/sh
set -e
if [ -n "${DATABASE_URL:-}" ]; then
  echo "[entrypoint] drizzle-kit push"
  node /app/scripts/db-migrate.mjs || exit 1
fi
exec "$@"
