"use client";

import { styles } from "@/components/ui/styles";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className={`${styles.card} mx-auto max-w-xl p-8 text-center`} role="alert">
      <h1 className="text-2xl font-bold text-slate-950">Щось пішло не так</h1>
      <p className="mt-2 text-slate-600">Не вдалося завантажити дані. Спробуйте пізніше.</p>
      <button className={`${styles.buttonPrimary} mt-5`} onClick={retry} type="button">
        Спробувати ще раз
      </button>
    </section>
  );
}
