import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdMatches } from "@/components/ad-matches";
import { AdPhoto } from "@/components/ad-photo";
import DeleteAdForm from "@/components/delete-ad-form";
import { EventDate } from "@/components/event-date";
import { TypeBadge } from "@/components/type-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { styles } from "@/components/ui/styles";
import { adRepository } from "@/data/ad-repository";
import { getOptionalSession } from "@/data/auth-session";
import { isAdOwner } from "@/domain/ad-access";

export default function AdDetailPage({ params }: PageProps<"/ads/[id]">) {
  return (
    <Suspense fallback={<Skeleton label="Завантаження оголошення…" />}>
      <AdDetailContent params={params} />
    </Suspense>
  );
}

async function AdDetailContent({ params }: Pick<PageProps<"/ads/[id]">, "params">) {
  const { id } = await params;
  const [ad, session] = await Promise.all([adRepository.findById(id), getOptionalSession()]);
  if (!ad) notFound();

  const details = [
    { term: "Категорія", value: ad.category },
    { term: "Населений пункт", value: ad.city },
    ...(ad.place ? [{ term: "Місце", value: ad.place }] : []),
    { term: "Дата події", value: <EventDate date={ad.eventDate} /> },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <Link className={`${styles.link} mb-4 inline-block text-sm`} href="/ads">
        ← До оголошень
      </Link>
      <article className={`${styles.card} p-5 sm:p-8`}>
        <TypeBadge type={ad.type} />
        <h1 className="mt-4 text-3xl font-bold tracking-tight wrap-break-word text-slate-950">{ad.title}</h1>
        {ad.hasPhoto && <AdPhoto ad={ad} className="mt-5 aspect-4/3 rounded-2xl" />}
        <p className="mt-4 leading-7 wrap-break-word whitespace-pre-wrap text-slate-700">{ad.description}</p>
        <dl className="mt-7 grid gap-4 rounded-2xl bg-slate-50 p-5 sm:grid-cols-2">
          {details.map(({ term, value }) => (
            <div key={term}>
              <dt className="text-xs font-bold tracking-wider text-slate-500 uppercase">{term}</dt>
              <dd className="mt-1 font-semibold wrap-break-word text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
        {isAdOwner(ad, session?.user.id) && (
          <div className="mt-6 flex flex-wrap items-start gap-3 border-t border-slate-200 pt-5">
            <Link className={styles.buttonSecondary} href={`/ads/${ad.id}/edit`}>
              Редагувати
            </Link>
            <DeleteAdForm adId={ad.id} />
          </div>
        )}
      </article>
      <Suspense fallback={<Skeleton label="Пошук збігів…" />}>
        <AdMatches ad={ad} />
      </Suspense>
    </div>
  );
}
