import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

type Props = {
  label: string;
  value: number;
  tone: "green" | "red" | "blue";
};

export function StatCard({ label, value, tone }: Props) {
  const toneStyle =
    tone === "green"
      ? {
          text: "text-emerald-800",
          chip: "bg-emerald-100 text-emerald-700",
          border: "border-emerald-100",
          gradient: "from-white via-white to-emerald-50",
          Icon: ArrowUpRight,
        }
      : tone === "red"
        ? {
            text: "text-rose-800",
            chip: "bg-rose-100 text-rose-700",
            border: "border-rose-100",
            gradient: "from-white via-white to-rose-50",
            Icon: ArrowDownRight,
          }
        : {
            text: "text-sky-800",
            chip: "bg-sky-100 text-sky-700",
            border: "border-sky-100",
            gradient: "from-white via-white to-slate-50",
            Icon: Minus,
          };

  const Icon = toneStyle.Icon;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border ${toneStyle.border} bg-white shadow-sm`}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${toneStyle.gradient} opacity-80`}
      />
      <div className="relative flex items-center justify-between gap-4 p-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-slate-700">{label}</p>
          <p className={`text-2xl font-semibold tabular-nums ${toneStyle.text}`}>
            {value.toLocaleString("ja-JP", { style: "currency", currency: "JPY" })}
          </p>
        </div>
        <span
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${toneStyle.chip} shadow-sm self-center`}
        >
          <Icon size={18} />
        </span>
      </div>
    </div>
  );
}
