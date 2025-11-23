import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  DB_MAX_CLIENTS: z.coerce.number().int().positive().optional(),
  DB_IDLE_TIMEOUT_MS: z.coerce.number().int().nonnegative().optional(),
  DB_CONNECTION_TIMEOUT_MS: z.coerce.number().int().positive().optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables: ${parsed.error.message}`);
}

export const env = parsed.data;
