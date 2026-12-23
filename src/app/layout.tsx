import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import AuthNavigation from "@/components/auth-navigation";
import { styles } from "@/components/ui/styles";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: { default: "FindIt", template: "%s · FindIt" },
  description: "Оголошення про загублені та знайдені речі",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <Link className={`${styles.focusRing} flex items-center gap-2.5 rounded-lg`} href="/ads">
              <span className="grid size-9 place-items-center rounded-xl bg-emerald-700 text-white">
                <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.35-5.15a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
                </svg>
              </span>
              <span className="text-xl font-bold tracking-tight text-slate-950">
                Find<span className="text-emerald-700">It</span>
              </span>
            </Link>
            <div className="flex items-center gap-1 sm:gap-2">
              <Link
                className={`${styles.focusRing} rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-950`}
                href="/statistics"
              >
                Статистика
              </Link>
              <AuthNavigation />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</main>
      </body>
    </html>
  );
}
