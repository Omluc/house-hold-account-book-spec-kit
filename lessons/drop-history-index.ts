import { dropHistoryIndex, handleScript, startDb } from "./utils";

handleScript(async () => {
  await startDb();
  await dropHistoryIndex();
});
