import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";

export type EntryMemoTextVariant = "text" | "pill";

export type EntryMemoTextProps = {
  memo?: string | null;
  variant?: EntryMemoTextVariant;
  className?: string;
  placeholder?: string;
  prefixLabel?: string;
};

export function EntryMemoText({
  memo,
  variant = "text",
  className,
  placeholder = "メモなし",
  prefixLabel,
}: EntryMemoTextProps) {
  const content = memo?.trim() || placeholder;
  if (variant === "pill") {
    return (
      <Badge size="sm" className={cn("text-zinc-600 truncate", className)}>
        {prefixLabel ? `${prefixLabel} ` : ""}
        {content}
      </Badge>
    );
  }

  return (
    <span className={cn("text-sm text-zinc-600 line-clamp-1", className)}>
      {prefixLabel ? `${prefixLabel} ` : ""}
      {content}
    </span>
  );
}
