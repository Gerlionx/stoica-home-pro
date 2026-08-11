import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env["DATABASE_URL"] ?? "postgresql://stoica:stoica_dev_change_me@127.0.0.1:15436/stoica";

const globalForDb = globalThis as unknown as {
  stoicaSql?: ReturnType<typeof postgres>;
};

const sql =
  globalForDb.stoicaSql ??
  postgres(connectionString, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });

if (process.env["NODE_ENV"] !== "production") {
  globalForDb.stoicaSql = sql;
}

export const db = drizzle(sql, { schema });
export type Db = typeof db;
