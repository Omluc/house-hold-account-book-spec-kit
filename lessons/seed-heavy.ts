import process from "node:process";
import {
  ensurePgcrypto,
  handleScript,
  log,
  seedEntries,
  startDb,
  type SeedEntriesOptions,
} from "./utils";

const DEFAULT_ROWS = 2_000_000;
const DEFAULT_DAY_SPAN = 365 * 3;
const DEFAULT_HOT_MEMO = "激重検索ワード";
const DEFAULT_HOT_RATIO = 0.6;

type ParsedArgs = {
  rows: number;
  daySpan: number;
  memoHotspot?: NonNullable<SeedEntriesOptions["memoHotspot"]>;
};

const usage = `使い方:
  npm run lessons:seed-heavy -- [件数] [オプション]

オプション:
  --rows <number>        投入する件数（省略時は${DEFAULT_ROWS.toLocaleString("ja-JP")}件）
  --span-days <number>   日付のばらつきを与える日数（デフォルト: ${DEFAULT_DAY_SPAN}日）
  --span-years <number>  上記と同じだが年単位指定
  --hot-memo <string>    集中的に付与するメモ文字列
  --hot-ratio <0-1>      ホットメモを付与する割合（デフォルト: ${DEFAULT_HOT_RATIO}）
  --hot-memo-fixed       ホットメモを連番ではなく固定文字列で付与
  --hot-memo-seq         ホットメモを強制的に連番付与（デフォルト挙動）
  --no-hot-memo          ホットメモを無効化
  -h, --help             このメッセージを表示
`;

const parsePositiveInt = (input: string, label: string) => {
  const value = Number(input);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} は正の数で指定してください: ${input}`);
  }
  return Math.trunc(value);
};

const parseRatio = (input: string) => {
  const value = Number(input);
  if (!Number.isFinite(value)) {
    throw new Error(`割合は数値で指定してください: ${input}`);
  }
  return Math.min(Math.max(value, 0), 1);
};

const parseArgs = (): ParsedArgs => {
  const args = process.argv.slice(2);
  const config: ParsedArgs = {
    rows: DEFAULT_ROWS,
    daySpan: DEFAULT_DAY_SPAN,
    memoHotspot: { value: DEFAULT_HOT_MEMO, ratio: DEFAULT_HOT_RATIO, sequential: true },
  };
  const positional: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (!token.startsWith("--")) {
      if (token === "-h") {
        console.log(usage);
        process.exit(0);
      }
      positional.push(token);
      continue;
    }
    if (token === "--help") {
      console.log(usage);
      process.exit(0);
    }
    if (token === "--no-hot-memo") {
      config.memoHotspot = undefined;
      continue;
    }
    const next = args[i + 1];
    if (!next || next.startsWith("--")) {
      throw new Error(`${token} の値が指定されていません`);
    }
    switch (token) {
      case "--rows":
        config.rows = parsePositiveInt(next, "rows");
        break;
      case "--span-days":
        config.daySpan = parsePositiveInt(next, "span-days");
        break;
      case "--span-years":
        config.daySpan = parsePositiveInt(String(parseFloat(next) * 365), "span-years");
        break;
      case "--hot-memo":
        config.memoHotspot = {
          value: next,
          ratio: config.memoHotspot?.ratio ?? DEFAULT_HOT_RATIO,
          sequential: config.memoHotspot?.sequential ?? true,
        };
        break;
      case "--hot-ratio":
        config.memoHotspot = config.memoHotspot ?? {
          value: DEFAULT_HOT_MEMO,
          sequential: true,
        };
        config.memoHotspot.ratio = parseRatio(next);
        break;
      case "--hot-memo-fixed":
        config.memoHotspot = config.memoHotspot ?? {
          value: DEFAULT_HOT_MEMO,
          ratio: DEFAULT_HOT_RATIO,
        };
        config.memoHotspot.sequential = false;
        break;
      case "--hot-memo-seq":
        config.memoHotspot = config.memoHotspot ?? {
          value: DEFAULT_HOT_MEMO,
          ratio: DEFAULT_HOT_RATIO,
        };
        config.memoHotspot.sequential = true;
        break;
      default:
        throw new Error(`不明なオプションです: ${token}`);
    }
    i++;
  }

  if (positional[0]) {
    config.rows = parsePositiveInt(positional[0], "rows");
  }

  if (config.memoHotspot && config.memoHotspot.ratio === 0) {
    config.memoHotspot = undefined;
  }

  return config;
};

handleScript(async () => {
  const { rows, daySpan, memoHotspot } = parseArgs();
  const memoMode = memoHotspot ? (memoHotspot.sequential === false ? "固定" : "連番") : "なし";
  log(
    `シード設定: 件数=${rows.toLocaleString("ja-JP")}件, 日付スパン=${daySpan}日, 集中メモ=${memoHotspot?.value ?? "なし"} (${memoHotspot ? `${Math.round((memoHotspot.ratio ?? 0) * 100)}% / ${memoMode}` : "0%"})`,
  );
  await startDb();
  await ensurePgcrypto();
  await seedEntries(rows, { daySpan, memoHotspot });
});
