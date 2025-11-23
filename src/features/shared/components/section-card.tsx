import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/utils/cn";

type SectionCardProps = {
  title: string;
  description?: string;
  badge?: ReactNode;
  children: ReactNode;
  titleClassName?: string;
  contentClassName?: string;
};

export function SectionCard({
  title,
  description,
  badge,
  children,
  titleClassName = "text-lg",
  contentClassName,
}: SectionCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className={titleClassName}>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        {badge ? (
          <span className="self-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
            {badge}
          </span>
        ) : null}
      </CardHeader>
      <CardContent className={cn(contentClassName)}>{children}</CardContent>
    </Card>
  );
}
