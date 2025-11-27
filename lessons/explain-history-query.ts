import { explainHistoryQuery, handleScript, startDb } from "./utils";

handleScript(async () => {
  await startDb();
  await explainHistoryQuery();
});
