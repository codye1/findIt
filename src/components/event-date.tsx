import { toIsoDate } from "@/domain/ad";

// Дата події зберігається без часу (UTC-північ), тому форматуємо теж в UTC.
const formatter = new Intl.DateTimeFormat("uk-UA", { dateStyle: "long", timeZone: "UTC" });

export function EventDate({ date }: { date: Date }) {
  return <time dateTime={toIsoDate(date)}>{formatter.format(date)}</time>;
}
