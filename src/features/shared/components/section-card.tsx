import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/utils/cn";

type SectionCardProps = {
  title?: ReactNode;
  description?: ReactNode;
  headerAccessory?: ReactNode;
  children: ReactNode;
  titleClassName?: string;
  contentClassName?: string;
  headerClassName?: string;
};

export function SectionCard({
  title,
  description,
  headerAccessory,
  children,
  titleClassName = "text-lg",
  contentClassName,
  headerClassName,
}: SectionCardProps) {
  const hasDescription = description !== null && description !== undefined;
  const hasHeaderText = Boolean(title || hasDescription);
  const hasAccessory = Boolean(headerAccessory);
  const showHeader = hasHeaderText || hasAccessory;
  const isSimpleDescription =
    typeof description === "string" || typeof description === "number";

  return (
    <Card>
      {showHeader ? (
        <CardHeader
          className={cn(
            "flex flex-wrap items-center gap-3",
            hasHeaderText ? "justify-between" : "justify-end",
            headerClassName,
          )}
        >
          {hasHeaderText ? (
            <div>
              {title ? <CardTitle className={titleClassName}>{title}</CardTitle> : null}
              {hasDescription ? (
                isSimpleDescription ? (
                  <CardDescription>{description}</CardDescription>
                ) : (
                  <div className="text-sm text-slate-500">{description}</div>
                )
              ) : null}
            </div>
          ) : null}
          {hasAccessory ? <div className="flex items-center gap-2">{headerAccessory}</div> : null}
        </CardHeader>
      ) : null}
      <CardContent className={cn(contentClassName)}>{children}</CardContent>
    </Card>
  );
}
