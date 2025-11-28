import process from "node:process";
import {
  explainEntriesQuery,
  handleScript,
  log,
  startDb,
  type ExplainEntriesQueryOptions,
} from "./utils";

const usage = `使い方:
  npm run lessons:explain-search -- [オプション]

オプション:
  --memo <文字列>   メモ検索語（デフォルト: 激重検索ワード）
  --limit <件数>    LIMIT 値（デフォルト: 50）
  --offset <件数>   OFFSET 値（デフォルト: 0）
  -h, --help        このメッセージを表示
`;

const parseArgs = (): ExplainEntriesQueryOptions => {
  const args = process.argv.slice(2);
  const options: ExplainEntriesQueryOptions = {
    memo: "激重検索ワード",
    limit: 50,
    offset: 0,
  };

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (token === "-h" || token === "--help") {
      console.log(usage);
      process.exit(0);
    }
    if (!token.startsWith("--")) {
      continue;
    }
    const next = args[i + 1];
    if (!next || next.startsWith("--")) {
      throw new Error(`${token} の値が指定されていません`);
    }
    switch (token) {
      case "--memo":
        options.memo = next;
        break;
      case "--limit":
        options.limit = Number(next);
        break;
      case "--offset":
        options.offset = Number(next);
        break;
      default:
        throw new Error(`不明なオプションです: ${token}`);
    }
    i++;
  }

  return options;
};

handleScript(async () => {
  const options = parseArgs();
  log("Postgres 状態を確認します...");
  await startDb();
  await explainEntriesQuery(options);
});
