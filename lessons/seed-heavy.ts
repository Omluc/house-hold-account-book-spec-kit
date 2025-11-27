import process from "node:process";
import { ensurePgcrypto, handleScript, seedEntries, startDb } from "./utils";

handleScript(async () => {
  const arg = process.argv[2];
  const rows = arg ? Number(arg) : 500_000;
  if (!Number.isFinite(rows) || rows <= 0) {
    throw new Error(`件数が不正です: ${arg}`);
  }
  await startDb();
  await ensurePgcrypto();
  await seedEntries(Math.trunc(rows));
});
