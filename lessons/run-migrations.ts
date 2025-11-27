import { handleScript, runMigrations, startDb } from "./utils";

handleScript(async () => {
  await startDb();
  await runMigrations();
});
