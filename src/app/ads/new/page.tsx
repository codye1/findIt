import type { Metadata } from "next";
import { Suspense } from "react";
import AdForm from "@/components/ad-form";
import { PageHeader } from "@/components/ui/page-header";
import { SignInPrompt } from "@/components/ui/sign-in-prompt";
import { Skeleton } from "@/components/ui/skeleton";
import { getOptionalSession } from "@/data/auth-session";

export const metadata: Metadata = { title: "Нове оголошення" };

export default function NewAdPage() {
  return (
    <Suspense fallback={<Skeleton label="Завантаження форми…" />}>
      <NewAdContent />
    </Suspense>
  );
}

async function NewAdContent() {
  const session = await getOptionalSession();
  if (!session) return <SignInPrompt action="створити оголошення" />;

  return (
    <section className="mx-auto max-w-3xl">
      <PageHeader title="Нове оголошення" description="Розкажіть, що сталося і де." />
      <AdForm />
    </section>
  );
}
