import type { Ad } from "../ad";
import type { AdRepository } from "../ad-repository";
import { cosineSimilarity, tfIdfVectors } from "./tfidf";
import { normalizeText, tokenize } from "./tokenize";

export const MATCH_THRESHOLD = 60;
/** Ваги складових у відсотках: цілі числа не накопичують похибку на межі порога. */
export const MATCH_WEIGHTS = { text: 40, category: 25, location: 20, date: 15 } as const;

/** Кожна складова — від 0 до 100. */
export type MatchComponents = Record<keyof typeof MATCH_WEIGHTS, number>;

export interface Match extends MatchComponents {
  ad: Ad;
  score: number;
}

export function totalScore(components: MatchComponents): number {
  const keys = Object.keys(MATCH_WEIGHTS) as (keyof MatchComponents)[];
  return keys.reduce((sum, key) => sum + MATCH_WEIGHTS[key] * components[key], 0) / 100;
}

export function categoryScore(a: Ad, b: Ad): number {
  return normalizeText(a.category) === normalizeText(b.category) ? 100 : 0;
}

export function locationScore(a: Ad, b: Ad): number {
  if (normalizeText(a.city) !== normalizeText(b.city)) return 0;
  const samePlace = a.place && b.place && normalizeText(a.place) === normalizeText(b.place);
  return samePlace ? 100 : 50;
}

export function dateScore(a: Ad, b: Ad): number {
  // Дати зберігаються як північ UTC, тому різниця кратна добі.
  const days = Math.abs(a.eventDate.getTime() - b.eventDate.getTime()) / 86_400_000;
  if (days === 0) return 100;
  if (days <= 3) return 70;
  if (days <= 7) return 40;
  return 0;
}

function oppositeType(type: Ad["type"]): Ad["type"] {
  return type === "LOST" ? "FOUND" : "LOST";
}

/** Потенційні збіги за спаданням оцінки. IDF рахується за цим оголошенням і кандидатами. */
export function findMatches(target: Ad, ads: Ad[]): Match[] {
  const candidates = ads.filter((ad) => ad.type === oppositeType(target.type));
  const [targetVector, ...vectors] = tfIdfVectors(
    [target, ...candidates].map((ad) => tokenize(`${ad.title} ${ad.description}`)),
  );

  return candidates
    .map((ad, index) => {
      const components: MatchComponents = {
        text: cosineSimilarity(targetVector, vectors[index]) * 100,
        category: categoryScore(target, ad),
        location: locationScore(target, ad),
        date: dateScore(target, ad),
      };
      return { ad, ...components, score: totalScore(components) };
    })
    .filter((match) => match.score >= MATCH_THRESHOLD)
    .sort((a, b) => b.score - a.score);
}

export async function getMatches(
  repository: Pick<AdRepository, "search">,
  target: Ad,
): Promise<Match[]> {
  return findMatches(target, await repository.search({ type: oppositeType(target.type) }));
}
