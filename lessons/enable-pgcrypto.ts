import { ensurePgcrypto, handleScript, startDb } from "./utils";

handleScript(async () => {
  await startDb();
  await ensurePgcrypto();
});
