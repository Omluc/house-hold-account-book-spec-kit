import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

type Props = {
  children: ReactNode;
  maxWidthClassName?: string;
};

export function PageShell({ children, maxWidthClassName = "max-w-5xl" }: Props) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-slate-50 to-white font-sans text-slate-900">
      <div className="mx-auto flex w-full flex-col gap-8 px-4 pb-8 pt-2 sm:px-6 sm:pb-10 sm:pt-3 lg:px-8">
        <div className={cn("mx-auto flex w-full flex-col gap-6", maxWidthClassName)}>
          {children}
        </div>
      </div>
    </div>
  );
}
