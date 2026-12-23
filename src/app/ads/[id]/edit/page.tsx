import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdForm from "@/components/ad-form";
import { PageHeader } from "@/components/ui/page-header";
import { SignInPrompt } from "@/components/ui/sign-in-prompt";
import { Skeleton } from "@/components/ui/skeleton";
import { adRepository } from "@/data/ad-repository";
import { getOptionalSession } from "@/data/auth-session";
import { toIsoDate } from "@/domain/ad";
import { isAdOwner } from "@/domain/ad-access";
import { CONTACT_NOT_SPECIFIED } from "@/domain/contact";

export const metadata: Metadata = { title: "Редагування оголошення" };

export default function EditAdPage({ params }: PageProps<"/ads/[id]/edit">) {
  return (
    <Suspense fallback={<Skeleton label="Завантаження форми…" />}>
      <EditAdContent params={params} />
    </Suspense>
  );
}

async function EditAdContent({ params }: Pick<PageProps<"/ads/[id]/edit">, "params">) {
  const { id } = await params;
  const session = await getOptionalSession();
  if (!session) return <SignInPrompt action="редагувати оголошення" />;

  const ad = await adRepository.findById(id);
  if (!ad || !isAdOwner(ad, session.user.id)) notFound();

  return (
    <section className="mx-auto max-w-3xl">
      <PageHeader title="Редагування оголошення" />
      <AdForm
        // Окремий стан форми для кожного оголошення.
        key={ad.id}
        adId={ad.id}
        initialValues={{
          type: ad.type,
          title: ad.title,
          description: ad.description,
          category: ad.category,
          city: ad.city,
          place: ad.place ?? "",
          eventDate: toIsoDate(ad.eventDate),
          // Для старого оголошення без контакту власник обирає спосіб і вводить дані заново.
          contactType: ad.contactValue === CONTACT_NOT_SPECIFIED ? "" : ad.contactType,
          contactValue: ad.contactValue === CONTACT_NOT_SPECIFIED ? "" : ad.contactValue,
        }}
      />
    </section>
  );
}
