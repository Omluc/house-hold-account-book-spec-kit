import { format, parseISO } from "date-fns";

export function formatDateDisplay(value: string, pattern = "yyyy/MM/dd"): string {
  if (!value) return "";
  try {
    return format(parseISO(value), pattern);
  } catch {
    return value;
  }
}
