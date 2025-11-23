import dayjs from "dayjs";
import ja from "dayjs/locale/ja";

dayjs.locale(ja);

export function formatDateDisplay(date?: string | Date | null, pattern = "YYYY/MM/DD") {
  const parsed = dayjs(date);
  if (!parsed.isValid()) {
    return "";
  }
  return parsed.format(pattern);
}
