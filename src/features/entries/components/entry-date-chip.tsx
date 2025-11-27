import { DateText } from "@/components/typography";
import { cn } from "@/utils/cn";

export type EntryDateChipSize = "sm" | "xs";

export type EntryDateChipProps = {
  date: string;
  size?: EntryDateChipSize;
  prefixLabel?: string;
  className?: string;
};

export function EntryDateChip({ date, prefixLabel, size = "xs", className }: EntryDateChipProps) {
  return (
    <DateText
      value={date}
      variant="badge"
      size={size === "sm" ? "sm" : "xs"}
      prefixLabel={prefixLabel}
      className={cn("shrink-0", className)}
    />
  );
}
