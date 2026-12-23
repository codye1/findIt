import Link from "next/link";
import { AdPhoto } from "@/components/ad-photo";
import { EventDate } from "@/components/event-date";
import { TypeBadge } from "@/components/type-badge";
import { styles } from "@/components/ui/styles";
import type { Ad } from "@/domain/ad";

export function AdCard({ ad }: { ad: Ad }) {
  return (
    <Link
      className={`${styles.card} ${styles.focusRing} group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg`}
      href={`/ads/${ad.id}`}
    >
      {ad.hasPhoto && <AdPhoto ad={ad} className="mb-4 aspect-4/3 rounded-xl" />}
      <div>
        <TypeBadge type={ad.type} />
      </div>
      <h2 className="mt-3 text-lg font-bold wrap-break-word text-slate-950 group-hover:text-emerald-800">
        {ad.title}
      </h2>
      <p className="mt-2 line-clamp-3 text-sm leading-6 wrap-break-word text-slate-600">{ad.description}</p>
      <div className="mt-auto pt-4">
        <div className="border-t border-slate-100 pt-3 text-sm">
          <p className="font-semibold wrap-break-word text-slate-800">{ad.category}</p>
          <p className="mt-0.5 wrap-break-word text-slate-500">
            {ad.city} · <EventDate date={ad.eventDate} />
          </p>
        </div>
      </div>
    </Link>
  );
}
