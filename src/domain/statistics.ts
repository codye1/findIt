import type { Ad, AdType } from "./ad";
import { normalizeText } from "./matching/tokenize";

export interface Statistics {
  total: number;
  byType: Record<AdType, number>;
  /** За спаданням кількості, далі за абеткою. */
  byCategory: { category: string; count: number }[];
}

export function calculateStatistics(ads: Pick<Ad, "type" | "category">[]): Statistics {
  const byType: Record<AdType, number> = { LOST: 0, FOUND: 0 };
  // «Ключі» та «ключі» — одна категорія, як у пошуку та зіставленні.
  const categories = new Map<string, { category: string; count: number }>();

  for (const { type, category } of ads) {
    byType[type] += 1;
    const key = normalizeText(category);
    const entry = categories.get(key) ?? { category, count: 0 };
    entry.count += 1;
    categories.set(key, entry);
  }

  return {
    total: ads.length,
    byType,
    byCategory: [...categories.values()].sort(
      (a, b) => b.count - a.count || a.category.localeCompare(b.category, "uk"),
    ),
  };
}
