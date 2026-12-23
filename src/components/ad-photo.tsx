import Image from "next/image";
import type { Ad } from "@/domain/ad";

export function AdPhoto({ ad, className }: { ad: Ad; className: string }) {
  return (
    <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
      {/* Файл уже обмежений за розміром, тому віддається без оптимізації. */}
      <Image alt={`Фото: ${ad.title}`} className="object-contain" fill src={`/ads/${ad.id}/photo`} unoptimized />
    </div>
  );
}
