import Link from "next/link";
import { EventDate } from "@/components/event-date";
import { styles } from "@/components/ui/styles";
import { adRepository } from "@/data/ad-repository";
import type { Ad } from "@/domain/ad";
import { getMatches, MATCH_WEIGHTS, type MatchComponents } from "@/domain/matching/match";

const LABELS: Record<keyof MatchComponents, string> = {
  text: "Текст",
  category: "Категорія",
  location: "Місце",
  date: "Дата",
};

const format = (value: number) => value.toLocaleString("uk-UA", { maximumFractionDigits: 1 });

export async function AdMatches({ ad }: { ad: Ad }) {
  const matches = await getMatches(adRepository, ad);

  return (
    <section aria-labelledby="matches-title" className="mt-8">
      <h2 className="text-2xl font-bold text-slate-950" id="matches-title">
        Потенційні збіги
      </h2>
      {matches.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-slate-600">
          Збігів поки немає.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-slate-600">
            Це рекомендації, а не підтвердження права власності на річ.
          </p>
          <ul className="mt-4 space-y-4">
            {matches.map(({ ad: found, score, ...components }) => (
              <li className={`${styles.card} p-5`} key={found.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <Link className={`${styles.link} text-lg wrap-break-word`} href={`/ads/${found.id}`}>
                      {found.title}
                    </Link>
                    <p className="mt-1 text-sm wrap-break-word text-slate-500">
                      {found.city} · <EventDate date={found.eventDate} />
                    </p>
                  </div>
                  <p className="shrink-0 text-2xl font-bold text-emerald-800">
                    <span className="sr-only">Оцінка збігу: </span>
                    {format(score)}
                  </p>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm sm:grid-cols-4">
                  {(Object.keys(LABELS) as (keyof MatchComponents)[]).map((key) => (
                    <div key={key}>
                      <dt className="text-slate-500">
                        {LABELS[key]} ({MATCH_WEIGHTS[key]}%)
                      </dt>
                      <dd className="font-semibold text-slate-900">{format(components[key])}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
