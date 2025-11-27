import type { EntryType } from "@/app/(dashboard)/_types/entry";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/utils/cn";

export type EntryTypeBadgeSize = "sm" | "md";

export type EntryTypeBadgeProps = {
  type: EntryType;
  size?: EntryTypeBadgeSize;
  className?: string;
};

const SIZE_STYLES: Record<EntryTypeBadgeSize, string> = {
  md: "min-w-[64px] px-3 py-1 text-sm",
  sm: "min-w-[58px] px-2.5 py-0.5 text-sm",
};

const LABEL_MAP: Record<EntryType, string> = {
  income: "収入",
  expense: "支出",
};

const TYPE_TONE_MAP: Record<EntryType, NonNullable<BadgeProps["tone"]>> = {
  income: "success",
  expense: "danger",
};

export function EntryTypeBadge({ type, size = "md", className }: EntryTypeBadgeProps) {
  const badgeSize = size === "md" ? "md" : "sm";
  return (
    <Badge
      variant="soft"
      tone={TYPE_TONE_MAP[type]}
      size={badgeSize}
      className={cn("justify-center", SIZE_STYLES[size], className)}
    >
      {LABEL_MAP[type]}
    </Badge>
  );
}
