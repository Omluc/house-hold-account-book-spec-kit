import { handleScript, stopDb } from "./utils";

handleScript(async () => {
  await stopDb();
});
