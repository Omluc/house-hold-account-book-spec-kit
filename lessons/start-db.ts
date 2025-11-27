import { handleScript, startDb } from "./utils";

handleScript(async () => {
  await startDb();
});
