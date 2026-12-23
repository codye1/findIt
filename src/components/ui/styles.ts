const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

const button = `inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

export const styles = {
  buttonPrimary: `${button} bg-emerald-700 text-white shadow-sm hover:bg-emerald-800`,
  buttonSecondary: `${button} border border-slate-300 bg-white text-slate-700 hover:border-emerald-400 hover:text-emerald-800`,
  buttonDanger: `${button} border border-red-200 bg-white text-red-700 hover:bg-red-50`,
  link: `rounded font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950 ${focusRing}`,
  card: "rounded-2xl border border-slate-200 bg-white shadow-sm",
  field:
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 aria-invalid:border-red-500",
  focusRing,
} as const;
