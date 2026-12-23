import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdCard } from "@/components/ad-card";
import DeleteAdForm from "@/components/delete-ad-form";
import { PageHeader } from "@/components/ui/page-header";
import { SignInPrompt } from "@/components/ui/sign-in-prompt";
import { Skeleton } from "@/components/ui/skeleton";
import { styles } from "@/components/ui/styles";
import { adRepository } from "@/data/ad-repository";
import { getOptionalSession } from "@/data/auth-session";
import { findOwnAds } from "@/domain/ad-access";

export const metadata: Metadata = { title: "Мої оголошення" };

export default function MyAdsPage() {
  return (
    <Suspense fallback={<Skeleton label="Завантаження ваших оголошень…" />}>
      <MyAdsContent />
    </Suspense>
  );
}

async function MyAdsContent() {
  const session = await getOptionalSession();
  const ads = await findOwnAds(adRepository, session?.user.id);
  if (!ads) return <SignInPrompt action="переглянути свої оголошення" />;

  return (
    <section>
      <PageHeader
        title="Мої оголошення"
        action={
          <Link className={styles.buttonPrimary} href="/ads/new">
            Створити оголошення
          </Link>
        }
      />
      {ads.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center text-slate-600">
          У вас поки немає оголошень.
        </p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ads.map((ad) => (
            <li className="flex flex-col gap-3" key={ad.id}>
              <div className="grow">
                <AdCard ad={ad} />
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <Link className={styles.buttonSecondary} href={`/ads/${ad.id}/edit`}>
                  Редагувати
                </Link>
                <DeleteAdForm adId={ad.id} returnTo="/my-ads" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
