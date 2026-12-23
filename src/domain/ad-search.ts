import { parseIsoDate, type Ad, type AdType } from "./ad";
import type { AdRepository } from "./ad-repository";

/** Незаданий фільтр відсутній; усі задані поєднуються через «І». */
export interface SearchFilters {
  /** Кожне слово має бути в назві або описі. */
  words?: string[];
  type?: AdType;
  category?: string;
  city?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

/** Значення параметрів URL (і полів форми пошуку). */
export interface SearchValues {
  q: string;
  type: string;
  category: string;
  city: string;
  from: string;
  to: string;
}

export type SearchParams = Record<string, string | string[] | undefined>;

export type SearchResult =
  | { success: true; ads: Ad[]; filtered: boolean }
  | { success: false; error: string };

export function readSearchValues(params: SearchParams): SearchValues {
  const read = (key: keyof SearchValues) => {
    const value = params[key];
    // Повторений у URL параметр: береться перше значення.
    return ((Array.isArray(value) ? value[0] : value) ?? "").trim();
  };

  return {
    q: read("q"),
    type: read("type"),
    category: read("category"),
    city: read("city"),
    from: read("from"),
    to: read("to"),
  };
}

export async function searchAds(
  repository: Pick<AdRepository, "search">,
  values: SearchValues,
): Promise<SearchResult> {
  const filters: SearchFilters = {};

  if (values.q) filters.words = values.q.split(/\s+/);
  if (values.type === "LOST" || values.type === "FOUND") filters.type = values.type;
  if (values.category) filters.category = values.category;
  if (values.city) filters.city = values.city;

  for (const [value, key] of [
    [values.from, "dateFrom"],
    [values.to, "dateTo"],
  ] as const) {
    if (!value) continue;
    const date = parseIsoDate(value);
    if (!date) return { success: false, error: "Вкажіть коректну дату." };
    filters[key] = date;
  }

  if (filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo) {
    return { success: false, error: "Початкова дата не може бути пізнішою за кінцеву." };
  }

  const ads = await repository.search(filters);
  return { success: true, ads, filtered: Object.keys(filters).length > 0 };
}
