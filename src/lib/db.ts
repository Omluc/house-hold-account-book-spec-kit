import * as schema from "@db/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/lib/env";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.DB_MAX_CLIENTS ?? 10,
  idleTimeoutMillis: env.DB_IDLE_TIMEOUT_MS ?? 30_000,
  connectionTimeoutMillis: env.DB_CONNECTION_TIMEOUT_MS ?? 5_000,
});

export const db = drizzle(pool, { schema });
