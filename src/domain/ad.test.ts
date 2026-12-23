import { describe, expect, it } from "vitest";
import { validateAdInput, type AdFormValues } from "./ad";

const NOW = new Date("2026-12-23T12:00:00Z");

const validValues: AdFormValues = {
  type: "LOST",
  title: " Гаманець ",
  description: " Чорний шкіряний гаманець ",
  category: "Особисті речі",
  city: "Київ",
  place: "",
  eventDate: "2026-12-22",
};

describe("validateAdInput", () => {
  it("очищає коректні дані, відхиляє хибні та рахує «сьогодні» за Києвом", () => {
    expect(validateAdInput(validValues, NOW)).toEqual({
      success: true,
      data: {
        type: "LOST",
        title: "Гаманець",
        description: "Чорний шкіряний гаманець",
        category: "Особисті речі",
        city: "Київ",
        place: null,
        eventDate: new Date("2026-12-22T00:00:00Z"),
      },
    });

    // Порожнє обов'язкове поле та дата в майбутньому.
    const rejected = validateAdInput({ ...validValues, title: " ", eventDate: "2026-12-24" }, NOW);

    expect(rejected).toEqual({
      success: false,
      errors: {
        title: "Вкажіть назву.",
        eventDate: "Дата події не може бути в майбутньому.",
      },
    });

    // Після півночі в Києві дата вже нова, хоча в UTC ще вчора.
    const afterMidnightInKyiv = new Date("2026-12-23T22:30:00Z");

    const result = validateAdInput(
      { ...validValues, eventDate: "2026-12-24" },
      afterMidnightInKyiv,
    );

    expect(result.success).toBe(true);
  });
});
