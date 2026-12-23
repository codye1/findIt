import { describe, expect, it } from "vitest";
import { calculateStatistics } from "./statistics";

describe("calculateStatistics", () => {
  it("рахує оголошення за типом і категорією, а без оголошень повертає нулі", () => {
    expect(calculateStatistics([])).toEqual({
      total: 0,
      byType: { LOST: 0, FOUND: 0 },
      byCategory: [],
    });

    expect(
      calculateStatistics([
        { type: "LOST", category: "Ключі" },
        { type: "FOUND", category: "ключі" },
        { type: "LOST", category: "Документи" },
      ]),
    ).toEqual({
      total: 3,
      byType: { LOST: 2, FOUND: 1 },
      byCategory: [
        { category: "Ключі", count: 2 },
        { category: "Документи", count: 1 },
      ],
    });
  });
});
