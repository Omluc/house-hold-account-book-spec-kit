import { createParser, parseAsInteger, useQueryState } from "nuqs";
import { useMemo } from "react";

export type UseQueryPageSizeArgs = {
  key: string;
  options: readonly number[];
  defaultValue: number;
};

const normalizeOptions = (options: readonly number[]) =>
  Array.from(
    new Set(
      options
        .map((value) => Math.floor(value))
        .filter((value) => Number.isFinite(value) && value > 0),
    ),
  ).sort((a, b) => a - b);

export function useQueryPageSize({ key, options, defaultValue }: UseQueryPageSizeArgs) {
  const normalizedOptions = useMemo(() => normalizeOptions(options), [options]);
  const fallback = normalizedOptions.includes(defaultValue)
    ? defaultValue
    : (normalizedOptions[0] ?? 10);

  const parser = useMemo(
    () =>
      createParser<number>({
        parse: (value) => {
          const parsed = parseAsInteger.parse(value);
          if (parsed == null) return fallback;
          return normalizedOptions.includes(parsed) ? parsed : fallback;
        },
        serialize: (value) => {
          const safeValue = normalizedOptions.includes(value) ? value : fallback;
          return parseAsInteger.serialize(safeValue);
        },
      }).withDefault(fallback),
    [fallback, normalizedOptions],
  );

  return useQueryState(key, parser);
}
