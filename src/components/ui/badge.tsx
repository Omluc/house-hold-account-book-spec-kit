import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full font-semibold leading-none ring-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
  {
    variants: {
      variant: {
        muted: "bg-zinc-100 text-zinc-700 ring-zinc-200",
        outline: "bg-white text-slate-700 ring-slate-200",
        subtle: "bg-slate-100 text-slate-700 ring-transparent",
        soft: "ring-transparent",
      },
      size: {
        xs: "px-2 py-0.5 text-[11px]",
        sm: "px-2.5 py-1 text-xs",
        md: "px-3 py-1.5 text-sm",
      },
      tone: {
        neutral: "",
        info: "",
        success: "",
        warning: "",
        danger: "",
      },
    },
    compoundVariants: [
      {
        variant: "soft",
        tone: "neutral",
        className: "bg-slate-100 text-slate-700 ring-slate-200",
      },
      {
        variant: "soft",
        tone: "info",
        className: "bg-sky-50 text-sky-700 ring-sky-200",
      },
      {
        variant: "soft",
        tone: "success",
        className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      },
      {
        variant: "soft",
        tone: "warning",
        className: "bg-amber-50 text-amber-800 ring-amber-200",
      },
      {
        variant: "soft",
        tone: "danger",
        className: "bg-rose-50 text-rose-700 ring-rose-200",
      },
    ],
    defaultVariants: {
      variant: "muted",
      size: "sm",
      tone: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, tone, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "span";
    return (
      <Comp
        ref={ref}
        className={cn(badgeVariants({ variant, size, tone }), className)}
        {...props}
      />
    );
  },
);
Badge.displayName = "Badge";

export { badgeVariants };
