import { format as formatDate, isValid, parse, parseISO } from "date-fns";
import { ja } from "date-fns/locale";

export const normalizeAmount = (input: unknown): number | undefined => {
  if (input == null) return undefined;
  if (typeof input === "number") {
    return Number.isNaN(input) ? undefined : input;
  }
  const numeric = Number(String(input).replace(/,/g, ""));
  return Number.isNaN(numeric) ? undefined : numeric;
};

type NumericLike = number | null | undefined;

export const formatNumber = (
  value: NumericLike,
  options?: Intl.NumberFormatOptions,
  locale = "ja-JP",
) => {
  if (value == null) return "";
  return value.toLocaleString(locale, options);
};

export const formatAmount = (value: unknown) => {
  const num = normalizeAmount(value);
  return num == null ? "" : formatNumber(num);
};

export const formatCurrency = (
  value: NumericLike,
  options?: Intl.NumberFormatOptions,
  locale = "ja-JP",
) => {
  if (value == null) return "";
  return value.toLocaleString(locale, {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
    ...options,
  });
};

export const formatMonthLabel = (value: string) => {
  try {
    const parsed = parse(value, "yyyy-MM", new Date());
    if (!isValid(parsed)) return value;
    return formatDate(parsed, "yyyy年M月", { locale: ja });
  } catch {
    return value;
  }
};

const parseDateInput = (date?: string | Date | null) => {
  if (!date) return null;
  if (date instanceof Date) {
    return isValid(date) ? date : null;
  }
  try {
    const parsed = parseISO(date);
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export function formatDateDisplay(date?: string | Date | null, pattern = "yyyy/MM/dd") {
  const parsed = parseDateInput(date);
  if (!parsed) return "";
  return formatDate(parsed, pattern, { locale: ja });
}
