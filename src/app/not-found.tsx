import Link from "next/link";
import { styles } from "@/components/ui/styles";

export default function NotFound() {
  return (
    <section className={`${styles.card} mx-auto max-w-xl p-8 text-center`}>
      <h1 className="text-2xl font-bold text-slate-950">Сторінку не знайдено</h1>
      <p className="mt-2 text-slate-600">Можливо, оголошення вже видалили.</p>
      <Link className={`${styles.buttonPrimary} mt-5`} href="/ads">
        До оголошень
      </Link>
    </section>
  );
}
