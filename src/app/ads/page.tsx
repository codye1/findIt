import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdCard } from "@/components/ad-card";
import { AdSearchForm } from "@/components/ad-search-form";
import { Alert } from "@/components/ui/alert";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { styles } from "@/components/ui/styles";
import { adRepository } from "@/data/ad-repository";
import { getOptionalSession } from "@/data/auth-session";
import { readSearchValues, searchAds } from "@/domain/ad-search";

export const metadata: Metadata = { title: "Оголошення" };

export default function AdsPage({ searchParams }: PageProps<"/ads">) {
  return (
    <Suspense fallback={<Skeleton label="Завантаження оголошень…" />}>
      <AdsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdsContent({ searchParams }: Pick<PageProps<"/ads">, "searchParams">) {
  // Очікування searchParams також відкладає читання списку зі збірки до запиту.
  const values = readSearchValues(await searchParams);
  const [result, session] = await Promise.all([
    searchAds(adRepository, values),
    getOptionalSession(),
  ]);

  return (
    <section>
      <PageHeader
        title="Оголошення"
        description="Знайдіть загублену річ або повідомте про знайдену."
        action={
          session ? (
            <Link className={styles.buttonPrimary} href="/ads/new">
              Створити оголошення
            </Link>
          ) : (
            <Link className={styles.buttonSecondary} href="/sign-in">
              Увійдіть, щоб створити оголошення
            </Link>
          )
        }
      />
      <AdSearchForm values={values} />
      {!result.success ? (
        <Alert message={result.error} />
      ) : result.ads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h2 className="text-xl font-bold text-slate-950">
            {result.filtered ? "Нічого не знайдено" : "Оголошень поки немає"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
            {result.filtered
              ? "Спробуйте інші слова або змініть фільтри."
              : "Якщо ви знайшли річ або загубили її, створіть перше оголошення."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.ads.map((ad) => (
            <li key={ad.id}>
              <AdCard ad={ad} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
