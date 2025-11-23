import { cn } from "@/utils/cn";

type SkeletonProps = {
  className?: string;
};

/**
 * シンプルなスケルトンブロック。className でサイズや角丸を指定。
 */
export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn("animate-pulse rounded-md bg-zinc-200", className)} />;
}
