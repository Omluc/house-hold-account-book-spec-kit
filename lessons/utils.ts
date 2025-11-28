import { spawn } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { config as loadEnv } from "dotenv";

loadEnv({ path: path.resolve(__dirname, "../.env") });
loadEnv({ path: path.resolve(__dirname, "../.env.local") });
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { Pool, type QueryResult } from "pg";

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
const resolveDatabaseUrl = () => {
  const value = process.env.DATABASE_URL;
  if (!value || value.trim().length === 0) {
    throw new Error("DATABASE_URL が設定されていません。 .env または環境変数を確認してください。");
  }
  return value;
};

export const DATABASE_URL = resolveDatabaseUrl();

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

let sharedPool: Pool | null = null;
let drizzleDb: ReturnType<typeof drizzle> | null = null;

const getDrizzleDb = () => {
  if (!sharedPool) {
    sharedPool = new Pool({ connectionString: DATABASE_URL });
    drizzleDb = drizzle(sharedPool);
  }
  return drizzleDb!;
};

export async function runSql(query: string): Promise<QueryResult> {
  const db = getDrizzleDb();
  return db.execute(sql.raw(query));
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
      await runSql("SELECT 1");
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
  await runSql('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');
}

const MEMO_CANDIDATES = [
  "昼食",
  "外食",
  "電車代",
  "給料",
  "ランチミーティング",
  "スーパー",
  "カフェ",
  "会議費",
  "ボーナス",
  "メモなし",
];

export const sanitizeSqlLiteral = (value: string) => value.replace(/'/g, "''");

export type SeedEntriesOptions = {
  daySpan?: number;
  memoHotspot?: {
    value: string;
    ratio?: number;
    sequential?: boolean;
  };
};

export async function seedEntries(rows: number, options: SeedEntriesOptions = {}) {
  if (!Number.isFinite(rows) || rows <= 0) {
    throw new Error(`件数が不正です: ${rows}`);
  }
  const memoArray = MEMO_CANDIDATES.map((label) => `'${label}'`).join(", ");
  const daySpanRaw = options.daySpan;
  const daySpan = Number.isFinite(daySpanRaw) && (daySpanRaw ?? 0) > 0 ? Math.trunc(daySpanRaw!) : 365;
  const memoHotspot = (() => {
    const rawValue = options.memoHotspot?.value?.trim();
    if (!rawValue) return null;
    const ratioRaw = options.memoHotspot?.ratio ?? 0.5;
    const ratio = Math.min(Math.max(ratioRaw, 0), 1);
    return {
      value: sanitizeSqlLiteral(rawValue),
      ratio,
      sequential: options.memoHotspot?.sequential ?? true,
    };
  })();
  const sequentialLabel = memoHotspot?.sequential ? "連番" : "固定";
  const memoValueExpression = memoHotspot
    ? memoHotspot.sequential
      ? `concat('${memoHotspot.value}-', lpad(series.memo_seq::text, 7, '0'))`
      : `'${memoHotspot.value}'`
    : undefined;
  const memoExpression = memoHotspot
    ? `CASE
         WHEN random() < ${memoHotspot.ratio} THEN ${memoValueExpression}
         WHEN random() < 0.35 THEN NULL
         ELSE (ARRAY[${memoArray}])[floor(random() * ${MEMO_CANDIDATES.length})::int + 1]
       END`
    : `CASE
         WHEN random() < 0.35 THEN NULL
         ELSE (ARRAY[${memoArray}])[floor(random() * ${MEMO_CANDIDATES.length})::int + 1]
       END`;
  log(
    `entriesテーブルに${rows.toLocaleString("ja-JP")}件のダミーデータを投入します... (日付スパン: ${daySpan}日` +
      (memoHotspot
        ? `, 集中メモ: "${memoHotspot.value}"(${Math.round(memoHotspot.ratio * 100)}% / ${sequentialLabel})`
        : "") +
      ")",
  );
  const sql = `TRUNCATE entries;
WITH series AS (
  SELECT g,
         (g % ${daySpan})::int AS day_offset,
         row_number() OVER (ORDER BY random()) AS memo_seq
  FROM generate_series(1, ${rows}) AS g
)
INSERT INTO entries (id, date, type, amount, memo, created_at, updated_at)
SELECT gen_random_uuid(),
       (current_date - series.day_offset)::date,
       CASE WHEN random() < 0.5 THEN 'income' ELSE 'expense' END,
       (floor(random() * 9900) + 100)::int,
       ${memoExpression},
       now() - (series.day_offset || ' days')::interval,
       now() - (series.day_offset || ' days')::interval
FROM series;`;
  await runSql(sql);
  log("ダミーデータ投入が完了しました。");
}

export async function dropHistoryIndex() {
  log("entries_date_created_at_idxインデックスを削除します...");
  await runSql("DROP INDEX IF EXISTS entries_date_created_at_idx;");
}

export async function runMigrations() {
  log("Drizzleマイグレーションを適用します...");
  await runNpm(["exec", "drizzle-kit", "push"], mergeProcessEnv({ DATABASE_URL }));
}

export async function explainHistoryQuery() {
  log("EXPLAIN (ANALYZE, BUFFERS) を実行します...");
  const result = await runSql(
    "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM entries ORDER BY date DESC, created_at DESC LIMIT 50;",
  );
  for (const row of result.rows ?? []) {
    const plan =
      (row as Record<string, unknown>)["QUERY PLAN"] ??
      (row as Record<string, unknown>)["?column?"] ??
      JSON.stringify(row);
    console.log(plan);
  }
}

export type ExplainEntriesQueryOptions = {
  limit?: number;
  offset?: number;
  memo?: string;
};

const coercePositiveInt = (value: number | undefined, fallback: number, min = 0) => {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  const normalized = Math.trunc(value);
  return normalized < min ? min : normalized;
};

export async function explainEntriesQuery(options: ExplainEntriesQueryOptions = {}) {
  const limit = Math.max(1, coercePositiveInt(options.limit, 50, 1));
  const offset = coercePositiveInt(options.offset, 0, 0);
  const memo = options.memo?.trim();
  const memoCondition = memo
    ? `WHERE memo ILIKE '%${sanitizeSqlLiteral(memo)}%'`
    : "";
  const explainSql = `EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM entries
${memoCondition}
ORDER BY date DESC, created_at DESC, memo ASC
LIMIT ${limit}
OFFSET ${offset};`;
  log(
    `EXPLAINクエリを実行します... (limit=${limit}, offset=${offset}, memo=${memo ?? "なし"})`,
  );
  const result = await runSql(explainSql);
  for (const row of result.rows ?? []) {
    const plan =
      (row as Record<string, unknown>)["QUERY PLAN"] ??
      (row as Record<string, unknown>)["?column?"] ??
      JSON.stringify(row);
    console.log(plan);
  }
}

export async function handleScript(fn: () => Promise<void>) {
  fn().catch((error) => {
    console.error("エラーが発生しました", error);
    process.exitCode = 1;
  });
}
