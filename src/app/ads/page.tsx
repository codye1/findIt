import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdCard } from "@/components/ad-card";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { styles } from "@/components/ui/styles";
import { adRepository } from "@/data/ad-repository";
import { getOptionalSession } from "@/data/auth-session";

export const metadata: Metadata = { title: "Оголошення" };

export default function AdsPage() {
  return (
    <Suspense fallback={<Skeleton label="Завантаження оголошень…" />}>
      <AdsContent />
    </Suspense>
  );
}

async function AdsContent() {
  // Список читається під час запиту, а не під час збірки.
  await connection();
  const [ads, session] = await Promise.all([adRepository.findAll(), getOptionalSession()]);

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
      {ads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h2 className="text-xl font-bold text-slate-950">Оголошень поки немає</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
            Якщо ви знайшли річ або загубили її, створіть перше оголошення.
          </p>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ads.map((ad) => (
            <li key={ad.id}>
              <AdCard ad={ad} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
