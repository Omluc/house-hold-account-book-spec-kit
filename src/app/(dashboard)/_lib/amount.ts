export const normalizeAmount = (input: unknown): number | undefined => {
  if (input == null) return undefined;
  if (typeof input === "number") {
    return Number.isNaN(input) ? undefined : input;
  }
  const numeric = Number(String(input).replace(/,/g, ""));
  return Number.isNaN(numeric) ? undefined : numeric;
};

export const formatAmount = (value: unknown) => {
  const num = normalizeAmount(value);
  return num == null ? "" : num.toLocaleString("ja-JP");
};
