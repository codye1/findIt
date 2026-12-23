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
  it("приймає коректні дані та прибирає зайві пробіли", () => {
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
  });

  it("відхиляє порожнє обов'язкове поле та дату в майбутньому", () => {
    const result = validateAdInput({ ...validValues, title: " ", eventDate: "2026-12-24" }, NOW);

    expect(result).toEqual({
      success: false,
      errors: {
        title: "Вкажіть назву.",
        eventDate: "Дата події не може бути в майбутньому.",
      },
    });
  });

  it("вважає сьогоднішньою дату за київським часом, навіть коли в UTC ще вчора", () => {
    const afterMidnightInKyiv = new Date("2026-12-23T22:30:00Z");

    const result = validateAdInput(
      { ...validValues, eventDate: "2026-12-24" },
      afterMidnightInKyiv,
    );

    expect(result.success).toBe(true);
  });
});
