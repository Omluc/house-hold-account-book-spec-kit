import { createParser, parseAsIndex, useQueryState } from "nuqs";
import { useEffect, useMemo } from "react";

const clampToRange = (value: number, maxIndex?: number) => {
  const normalized = Number.isFinite(value) ? value : 0;
  const upperBound = Number.isFinite(maxIndex ?? Number.NaN)
    ? Math.max(0, Math.floor(maxIndex as number))
    : Number.MAX_SAFE_INTEGER;
  const lowerClamped = Math.max(normalized, 0);
  return Math.min(lowerClamped, upperBound);
};

export function useBoundedQueryIndex(key: string, maxIndex?: number) {
  const parser = useMemo(
    () =>
      createParser<number>({
        parse: (value) => {
          const parsed = parseAsIndex.parse(value);
          return clampToRange(parsed ?? 0, maxIndex);
        },
        serialize: (value) => parseAsIndex.serialize(clampToRange(value, maxIndex)),
      }).withDefault(0),
    [maxIndex],
  );

  const [index, setIndex] = useQueryState(key, parser);

  useEffect(() => {
    if (!Number.isFinite(maxIndex ?? Number.NaN)) return;
    void setIndex((prev) => clampToRange(prev, maxIndex));
  }, [maxIndex, setIndex]);

  return [index, setIndex] as const;
}
