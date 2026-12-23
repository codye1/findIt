import { describe, expect, it, vi } from "vitest";
import type { Ad } from "./ad";
import { readSearchValues, searchAds, type SearchFilters } from "./ad-search";

/** Тестовий репозиторій у пам'яті з тими самими правилами пошуку, що й у БД. */
class InMemoryAdRepository {
  constructor(private readonly ads: Ad[]) {}

  async search({ words = [], type, category, city, dateFrom, dateTo }: SearchFilters) {
    const lower = (text: string) => text.toLocaleLowerCase("uk");

    return this.ads.filter(
      (ad) =>
        words.every((word) => lower(`${ad.title}\n${ad.description}`).includes(lower(word))) &&
        (!type || ad.type === type) &&
        (!category || lower(ad.category) === lower(category)) &&
        (!city || lower(ad.city) === lower(city)) &&
        (!dateFrom || ad.eventDate >= dateFrom) &&
        (!dateTo || ad.eventDate <= dateTo),
    );
  }
}

const base: Ad = {
  id: "match",
  ownerId: "owner",
  type: "LOST",
  title: "Чорний Гаманець",
  description: "Шкіряний, з документами",
  category: "Особисті речі",
  city: "Київ",
  place: null,
  eventDate: new Date("2026-12-10"),
  contactType: "PHONE",
  contactValue: "+380501234567",
  createdAt: new Date(),
  updatedAt: new Date(),
  hasPhoto: false,
};

describe("searchAds", () => {
  it("поєднує всі фільтри та не враховує регістр", async () => {
    // Кожне оголошення, крім першого, не відповідає рівно одній умові.
    const repository = new InMemoryAdRepository([
      base,
      { ...base, id: "word", description: "Шкіряний" },
      { ...base, id: "type", type: "FOUND" },
      { ...base, id: "category", category: "Документи" },
      { ...base, id: "city", city: "Львів" },
      { ...base, id: "early", eventDate: new Date("2026-11-30") },
      { ...base, id: "late", eventDate: new Date("2026-12-11") },
    ]);

    const result = await searchAds(
      repository,
      readSearchValues({
        q: "  гаманець ДОКУМЕНТ ",
        type: "LOST",
        category: "особисті речі",
        city: "КИЇВ",
        from: "2026-12-01",
        to: "2026-12-10",
      }),
    );

    expect(result).toMatchObject({ success: true, filtered: true, ads: [{ id: "match" }] });
    expect(result.success && result.ads).toHaveLength(1);
  });

  it("відхиляє початкову дату, пізнішу за кінцеву, без запиту до репозиторію", async () => {
    const repository = { search: vi.fn() };

    const result = await searchAds(
      repository,
      readSearchValues({ from: "2026-12-11", to: "2026-12-10" }),
    );

    expect(result).toEqual({
      success: false,
      error: "Початкова дата не може бути пізнішою за кінцеву.",
    });
    expect(repository.search).not.toHaveBeenCalled();
  });
});
