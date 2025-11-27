import { spawn } from "node:child_process";
import path from "node:path";
import process from "node:process";

const COMPOSE_CMD = process.env.COMPOSE_CMD ?? "docker compose";
const COMPOSE_PARTS = COMPOSE_CMD.split(/\s+/).filter(Boolean);
const COMPOSE_BIN = COMPOSE_PARTS[0] ?? "docker";
const COMPOSE_ARGS_BASE = COMPOSE_PARTS.slice(1);
const DB_SERVICE = process.env.DB_SERVICE ?? "db";

const mergeProcessEnv = (env?: Partial<NodeJS.ProcessEnv>): NodeJS.ProcessEnv => ({
  ...process.env,
  ...env,
});

export const ROOT_DIR = path.resolve(__dirname, "..");
export const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://app:app@localhost:5433/hhbook";

type DbCredentials = {
  user: string;
  password: string;
  database: string;
  host: string;
  port: number;
};

const DEFAULT_DB_CREDENTIALS: DbCredentials = {
  user: "app",
  password: "app",
  database: "hhbook",
  host: "localhost",
  port: 5432,
};

const dbCredentials = (() => {
  try {
    const url = new URL(DATABASE_URL);
    return {
      user: url.username || DEFAULT_DB_CREDENTIALS.user,
      password: url.password || DEFAULT_DB_CREDENTIALS.password,
      database: url.pathname.replace(/^\//, "") || DEFAULT_DB_CREDENTIALS.database,
      host: url.hostname || DEFAULT_DB_CREDENTIALS.host,
      port: Number(url.port) || DEFAULT_DB_CREDENTIALS.port,
    } satisfies DbCredentials;
  } catch {
    return DEFAULT_DB_CREDENTIALS;
  }
})();

const INTERNAL_DB_HOST = process.env.DB_INTERNAL_HOST ?? DEFAULT_DB_CREDENTIALS.host;
const INTERNAL_DB_PORT = (() => {
  const overridden = process.env.DB_INTERNAL_PORT;
  if (!overridden) return DEFAULT_DB_CREDENTIALS.port;
  const parsed = Number(overridden);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_DB_CREDENTIALS.port;
})();

const timestamp = () => new Date().toISOString().replace("T", " ").split(".")[0];

export const log = (message: string) => {
  console.log(`[${timestamp()}] ${message}`);
};

type RunOptions = {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  stdio?: "inherit" | "ignore" | "pipe";
};

export async function runCommand(command: string, args: string[], options: RunOptions = {}) {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: options.stdio ?? "inherit",
      cwd: options.cwd ?? ROOT_DIR,
      env: { ...process.env, ...options.env },
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} exited with code ${code}`));
    });
  });
}

async function runComposeExec(service: string, command: string[], options: RunOptions = {}) {
  await runCommand(COMPOSE_BIN, [...COMPOSE_ARGS_BASE, "exec", "-T", service, ...command], options);
}

async function runDbCommand(command: string[], options: RunOptions = {}) {
  await runComposeExec(DB_SERVICE, command, options);
}

export async function runCompose(args: string[]) {
  await runCommand(COMPOSE_BIN, [...COMPOSE_ARGS_BASE, ...args], { cwd: ROOT_DIR });
}

export async function runNpm(args: string[], env?: Partial<NodeJS.ProcessEnv>) {
  await runCommand("npm", args, { cwd: ROOT_DIR, env: env ? mergeProcessEnv(env) : undefined });
}

export async function runPsql(sql: string) {
  await runDbCommand(
    [
      "psql",
      "-h",
      INTERNAL_DB_HOST,
      "-p",
      String(INTERNAL_DB_PORT),
      "-U",
      dbCredentials.user,
      "-d",
      dbCredentials.database,
      "-v",
      "ON_ERROR_STOP=1",
      "-c",
      sql,
    ],
    {
      env: mergeProcessEnv({
        PGPASSWORD: dbCredentials.password,
      }),
    },
  );
}

export async function waitForDb(retries = 60, intervalMs = 1000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const ready = await (async () => {
      try {
        await runDbCommand(
          [
            "pg_isready",
            "-h",
            INTERNAL_DB_HOST,
            "-p",
            String(INTERNAL_DB_PORT),
            "-d",
            dbCredentials.database,
            "-U",
            dbCredentials.user,
          ],
          {
            stdio: "ignore",
            env: mergeProcessEnv({
              PGPASSWORD: dbCredentials.password,
            }),
          },
        );
        return true;
      } catch {
        return false;
      }
    })();
    if (ready) {
      await runPsql("SELECT 1");
      if (attempt > 1) {
        log(`DB接続に成功しました (試行${attempt}回目)`);
      }
      return;
    }
    if (attempt === retries) {
      throw new Error("DBが起動しませんでした");
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}

export async function startDb() {
  log("Postgresコンテナを起動します...");
  await runCompose(["up", "-d", DB_SERVICE]);
  log("DBヘルスチェックを待機中...");
  await waitForDb();
}

export async function stopDb() {
  log("Postgresコンテナを停止します...");
  await runCompose(["down"]);
}

export async function ensurePgcrypto() {
  log("pgcrypto拡張を有効化します...");
  await runPsql('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');
}

export async function seedEntries(rows: number) {
  log(`entriesテーブルに${rows}件のダミーデータを投入します...`);
  const sql = `TRUNCATE entries;
INSERT INTO entries (id, date, type, amount, memo, created_at, updated_at)
SELECT gen_random_uuid(),
       (current_date - ((g % 365)::int))::date,
       CASE WHEN random() < 0.5 THEN 'income' ELSE 'expense' END,
       (floor(random() * 9900) + 100)::int,
       NULL,
       now() - ((g % 365)::int || ' days')::interval,
       now() - ((g % 365)::int || ' days')::interval
FROM generate_series(1, ${rows}) AS g;`;
  await runPsql(sql);
  log("ダミーデータ投入が完了しました。");
}

export async function dropHistoryIndex() {
  log("entries_date_created_at_idxインデックスを削除します...");
  await runPsql("DROP INDEX IF EXISTS entries_date_created_at_idx;");
}

export async function runMigrations() {
  log("Drizzleマイグレーションを適用します...");
  await runNpm(["exec", "drizzle-kit", "push"], mergeProcessEnv({ DATABASE_URL }));
}

export async function explainHistoryQuery() {
  log("EXPLAIN (ANALYZE, BUFFERS) を実行します...");
  await runPsql(
    "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM entries ORDER BY date DESC, created_at DESC LIMIT 50;",
  );
}

export async function handleScript(fn: () => Promise<void>) {
  fn().catch((error) => {
    console.error("エラーが発生しました", error);
    process.exitCode = 1;
  });
}
