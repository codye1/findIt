import { describe, expect, it } from "vitest";
import type { Ad } from "../ad";
import { findMatches } from "./match";

const target: Ad = {
  id: "target",
  ownerId: "owner",
  type: "LOST",
  title: "М'яч",
  description: "червоний",
  category: "Спорт",
  city: "Київ",
  place: "Парк",
  eventDate: new Date("2026-12-10"),
  contactType: "PHONE",
  contactValue: "+380501234567",
  createdAt: new Date(),
  updatedAt: new Date(),
  hasPhoto: false,
};
const found = (id: string, changes: Partial<Ad> = {}): Ad => ({
  ...target,
  id,
  type: "FOUND",
  ...changes,
});
const day = (value: number) => new Date(`2026-12-${value}`);

describe("findMatches", () => {
  it("рахує оцінку за формулою", () => {
    // Очікуване значення пораховане вручну.
    // Слова: {м'яч, червоний} і {м'яч, синій} (апостроф набраний іншим символом). N = 2.
    // IDF: «м'яч» є в обох: ln(3/3) + 1 = 1; інші — в одному: ln(3/2) + 1 = 1,405465.
    // TF у всіх слів 1/2 і в косинусі скорочується: cos = 1 / (1 + 1,405465²) = 0,336097.
    // Text = 33,6097; Category = 100; Location = 100; Date = 70 (2 дні).
    // Score = 0,40×33,6097 + 0,25×100 + 0,20×100 + 0,15×70
    //       = 13,4439 + 25 + 20 + 10,5 = 68,9439.
    const [match] = findMatches(target, [
      found("a", { title: "Мʼяч", description: "синій", eventDate: day(12) }),
    ]);

    expect(match).toMatchObject({ category: 100, location: 100, date: 70 });
    expect(match.text).toBeCloseTo(33.6097, 3);
    expect(match.score).toBeCloseTo(68.9439, 3);
  });

  it("бере оцінки від 60 включно та впорядковує їх за спаданням", () => {
    const other = { title: "Ключі", description: "металеві" };
    // Без спільних слів Text = 0, тож 0 + 25 + 20 + 15 = 60 — це рівно поріг.
    // Та сама пара з різницею в 1 день: 0 + 25 + 20 + 10,5 = 55,5 — нижче порога.
    // Однаковий текст: 40 + 25 + 20 + 15 = 100.
    const matches = findMatches(target, [
      found("exactly60", other),
      found("below", { ...other, eventDate: day(11) }),
      found("same"),
    ]);

    expect(matches.map((match) => match.ad.id)).toEqual(["same", "exactly60"]);
    expect(matches[1].score).toBe(60);
  });

  it("не порівнює оголошення одного типу", () => {
    // Обидва кандидати повністю повторюють ціль (оцінка була б 100), відрізняється лише тип.
    const matches = findMatches(target, [{ ...target, id: "lost-copy" }, found("found-copy")]);

    expect(matches.map((match) => match.ad.id)).toEqual(["found-copy"]);
  });
});
