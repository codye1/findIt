import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { styles } from "@/components/ui/styles";
import { adRepository } from "@/data/ad-repository";
import { AD_TYPE_LABELS, type AdType } from "@/domain/ad";
import { calculateStatistics } from "@/domain/statistics";

export const metadata: Metadata = { title: "Статистика" };

export default function StatisticsPage() {
  return (
    <section className="mx-auto max-w-3xl">
      <PageHeader title="Статистика" />
      <Suspense fallback={<Skeleton label="Підрахунок…" />}>
        <StatisticsContent />
      </Suspense>
    </section>
  );
}

async function StatisticsContent() {
  // Значення рахуються під час кожного запиту, а не під час збірки.
  await connection();
  const { total, byType, byCategory } = calculateStatistics(await adRepository.search({}));

  const counters = [
    { label: "Всього оголошень", value: total },
    ...(Object.keys(AD_TYPE_LABELS) as AdType[]).map((type) => ({
      label: AD_TYPE_LABELS[type],
      value: byType[type],
    })),
  ];

  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        {counters.map(({ label, value }) => (
          <div className={`${styles.card} p-5`} key={label}>
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="mt-1 text-3xl font-bold text-slate-950">{value}</dd>
          </div>
        ))}
      </dl>
      <div className={`${styles.card} mt-6 p-5`}>
        <h2 className="text-xl font-bold text-slate-950">За категоріями</h2>
        {byCategory.length === 0 ? (
          <p className="mt-2 text-slate-600">Оголошень поки немає.</p>
        ) : (
          <table className="mt-3 w-full text-left">
            <thead className="sr-only">
              <tr>
                <th scope="col">Категорія</th>
                <th scope="col">Кількість</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {byCategory.map(({ category, count }) => (
                <tr key={category}>
                  <th className="py-2 pr-4 font-normal wrap-anywhere text-slate-800" scope="row">
                    {category}
                  </th>
                  <td className="py-2 text-right font-semibold text-slate-950">{count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
