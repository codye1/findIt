import { AD_TYPE_LABELS, type AdType } from "@/domain/ad";

export function TypeBadge({ type }: { type: AdType }) {
  const color = type === "LOST" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${color}`}>
      {AD_TYPE_LABELS[type]}
    </span>
  );
}
