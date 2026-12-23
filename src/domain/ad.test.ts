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
  contactType: "TELEGRAM",
  contactValue: " @olena_demo ",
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
        contactType: "TELEGRAM",
        contactValue: "@olena_demo",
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

    // Контакт: кожен спосіб має свій формат, межі включно.
    const accepts = (contactType: string, contactValue: string) =>
      validateAdInput({ ...validValues, contactType, contactValue }, NOW).success;
    const valid = {
      EMAIL: ["a.b+c@mail.example.ua"],
      TELEGRAM: ["@abcde", `@${"a".repeat(32)}`],
      PHONE: ["1234567", "+123456789012345"],
      OTHER: ["Viber: Олена"],
    };
    const invalid = {
      EMAIL: ["a@b", "a b@c.ua", "@c.ua"],
      TELEGRAM: ["abcde", "@abcd", `@${"a".repeat(33)}`, "@олена"],
      PHONE: ["123456", "1234567890123456", "050 123 45 67", "38+0501234567"],
      OTHER: ["   ", "Контакт не вказано"],
      SKYPE: ["olena"],
    };
    for (const [type, values] of Object.entries(valid)) {
      for (const value of values) expect(accepts(type, value), `${type} ${value}`).toBe(true);
    }
    for (const [type, values] of Object.entries(invalid)) {
      for (const value of values) expect(accepts(type, value), `${type} ${value}`).toBe(false);
    }
  });
});
