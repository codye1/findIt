/** Різні символи, якими набирають український апостроф: ’ ʼ ‘ ` ´ ′ ＇ */
const APOSTROPHES = /[\u2019\u02BC\u2018\u0060\u00B4\u2032\uFF07]/g;

/** Однакове написання для порівняння: регістр, апострофи, зайві пробіли. */
export function normalizeText(text: string): string {
  return text
    .normalize("NFC")
    .replace(APOSTROPHES, "'")
    .toLocaleLowerCase("uk")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Слова та числа. Апостроф усередині слова є його частиною («м'яч»),
 * а на початку чи в кінці — це лапки, які відкидаються.
 */
export function tokenize(text: string): string[] {
  return normalizeText(text).match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) ?? [];
}
