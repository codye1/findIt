import Link from "next/link";
import { styles } from "./styles";

export function SignInPrompt({ action }: { action: string }) {
  return (
    <p className={`${styles.card} mx-auto max-w-3xl p-6 text-slate-700`}>
      Щоб {action},{" "}
      <Link className={styles.link} href="/sign-in">
        увійдіть
      </Link>{" "}
      або{" "}
      <Link className={styles.link} href="/sign-up">
        зареєструйтеся
      </Link>
      .
    </p>
  );
}
