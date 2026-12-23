"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { styles } from "@/components/ui/styles";
import { authClient } from "@/data/auth-client";

const ERROR_MESSAGES: Record<string, string> = {
  USER_ALREADY_EXISTS: "Ця електронна адреса вже зареєстрована.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ця електронна адреса вже зареєстрована.",
  INVALID_EMAIL_OR_PASSWORD: "Неправильний email або пароль.",
  INVALID_EMAIL: "Перевірте формат електронної адреси.",
  PASSWORD_TOO_SHORT: "Пароль має містити щонайменше 8 символів.",
  PASSWORD_TOO_LONG: "Пароль задовгий.",
};

const FALLBACK_ERROR = "Не вдалося виконати запит. Спробуйте ще раз.";

export default function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const uid = useId();
  const [errorMessage, setErrorMessage] = useState("");
  const [pending, setPending] = useState(false);
  const isSignUp = mode === "sign-up";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (isSignUp && !name) {
      setErrorMessage("Вкажіть ім’я.");
      return;
    }

    setPending(true);
    try {
      const { error } = isSignUp
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password });

      if (error) {
        setErrorMessage(ERROR_MESSAGES[error.code ?? ""] ?? FALLBACK_ERROR);
        return;
      }

      // Next.js зберігає стан сторінки при переходах, тому пароль треба очистити.
      form.reset();
      router.replace("/ads");
      router.refresh();
    } catch {
      setErrorMessage("Немає зв’язку із сервером. Перевірте з’єднання та спробуйте ще раз.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={`${styles.card} mx-auto max-w-md p-6 sm:p-8`}>
      <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
        {isSignUp ? "Створити акаунт" : "З поверненням"}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {isSignUp ? "Реєстрація займе лише хвилину." : "Увійдіть, щоб керувати своїми оголошеннями."}
      </p>
      {/* method="post": якщо JS ще не завантажився, пароль не потрапить в адресу. */}
      <form className="mt-6 space-y-5" method="post" onSubmit={handleSubmit}>
        {isSignUp && (
          <Field id={`${uid}-name`} label="Ім’я">
            <input autoComplete="name" className={styles.field} id={`${uid}-name`} maxLength={80} name="name" required />
          </Field>
        )}
        <Field id={`${uid}-email`} label="Email">
          <input
            autoComplete="email"
            className={styles.field}
            id={`${uid}-email`}
            name="email"
            placeholder="name@example.com"
            required
            type="email"
          />
        </Field>
        <Field id={`${uid}-password`} label="Пароль">
          <input
            autoComplete={isSignUp ? "new-password" : "current-password"}
            className={styles.field}
            id={`${uid}-password`}
            minLength={isSignUp ? 8 : undefined}
            name="password"
            placeholder={isSignUp ? "Щонайменше 8 символів" : undefined}
            required
            type="password"
          />
        </Field>
        <Alert message={errorMessage} />
        <button className={`${styles.buttonPrimary} w-full`} disabled={pending} type="submit">
          {pending ? "Зачекайте…" : isSignUp ? "Зареєструватися" : "Увійти"}
        </button>
      </form>
      <p className="mt-5 text-sm text-slate-600">
        {isSignUp ? "Вже маєте обліковий запис?" : "Ще не зареєстровані?"}{" "}
        <Link className={styles.link} href={isSignUp ? "/sign-in" : "/sign-up"}>
          {isSignUp ? "Увійти" : "Створити обліковий запис"}
        </Link>
      </p>
    </section>
  );
}
