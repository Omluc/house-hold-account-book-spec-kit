import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/utils/cn";

type SectionCardProps = {
  title?: string;
  description?: string;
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
  const hasHeaderText = Boolean(title || description);
  const hasAccessory = Boolean(headerAccessory);
  const showHeader = hasHeaderText || hasAccessory;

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
              {description ? <CardDescription>{description}</CardDescription> : null}
            </div>
          ) : null}
          {hasAccessory ? <div className="flex items-center gap-2">{headerAccessory}</div> : null}
        </CardHeader>
      ) : null}
      <CardContent className={cn(contentClassName)}>{children}</CardContent>
    </Card>
  );
}
