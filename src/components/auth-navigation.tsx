"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { styles } from "@/components/ui/styles";
import { authClient } from "@/data/auth-client";

const navLink = `${styles.focusRing} rounded-lg px-3 py-2 font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-950 disabled:opacity-50`;

export default function AuthNavigation() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setFailed(true);
        return;
      }
      router.push("/ads");
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  // Поки сесія невідома, не показуємо кнопки гостя, щоб вони не «блимали».
  if (isPending) return <div aria-hidden="true" className="h-9" />;

  return (
    <nav aria-label="Навігація" className="flex items-center gap-1 text-sm sm:gap-2">
      {session ? (
        <>
          <Link className={navLink} href="/my-ads">
            Мої<span className="max-sm:sr-only"> оголошення</span>
          </Link>
          <span className="hidden max-w-40 truncate px-2 text-slate-500 sm:inline">{session.user.name}</span>
          <button className={navLink} disabled={pending} onClick={signOut} type="button">
            {pending ? "Вихід…" : "Вийти"}
          </button>
        </>
      ) : (
        <>
          <Link className={navLink} href="/sign-in">
            Увійти
          </Link>
          <Link className={navLink} href="/sign-up">
            Реєстрація
          </Link>
        </>
      )}
      {failed && (
        <span className="text-xs text-red-700" role="alert">
          Не вдалося вийти.
        </span>
      )}
    </nav>
  );
}
