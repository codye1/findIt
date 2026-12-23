import "server-only";
import { prisma } from "@/data/prisma";
import { AdNotFoundError, type Ad, type AdInput } from "@/domain/ad";
import type { AdRepository } from "@/domain/ad-repository";
import type { SearchFilters } from "@/domain/ad-search";
import type { Photo } from "@/domain/photo";
import type { PrismaClient } from "@/generated/prisma/client";

/** Разом з оголошенням читається лише факт наявності фото, без його вмісту. */
const include = { photo: { select: { adId: true } } } as const;

function toAd<T extends { photo: object | null }>({ photo, ...ad }: T) {
  return { ...ad, hasPhoto: photo !== null };
}

/** Prisma не екранує шаблони LIKE, тому `%` і `_` від користувача треба екранувати. */
function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}

export class PrismaAdRepository implements AdRepository {
  constructor(private readonly client: PrismaClient) {}

  async create(ownerId: string, data: AdInput, photo?: Photo): Promise<Ad> {
    // Вкладений запис виконується однією транзакцією.
    const ad = await this.client.ad.create({
      data: { ...data, ownerId, photo: photo && { create: photo } },
      include,
    });
    return toAd(ad);
  }

  async update(id: string, ownerId: string, data: AdInput): Promise<Ad> {
    // Одна транзакція: помилка читання не залишає зміну збереженою після повідомлення про невдачу.
    return this.client.$transaction(async (transaction) => {
      const { count } = await transaction.ad.updateMany({ where: { id, ownerId }, data });
      if (count === 0) throw new AdNotFoundError();
      return toAd(await transaction.ad.findUniqueOrThrow({ where: { id }, include }));
    });
  }

  async delete(id: string, ownerId: string): Promise<void> {
    const { count } = await this.client.ad.deleteMany({ where: { id, ownerId } });
    if (count === 0) throw new AdNotFoundError();
  }

  async findById(id: string): Promise<Ad | null> {
    const ad = await this.client.ad.findUnique({ where: { id }, include });
    return ad && toAd(ad);
  }

  async search({ words = [], type, category, city, dateFrom, dateTo }: SearchFilters): Promise<Ad[]> {
    const ignoreCase = "insensitive" as const;
    const ads = await this.client.ad.findMany({
      // Незадані (undefined) умови Prisma пропускає.
      where: {
        type,
        category: category ? { equals: escapeLike(category), mode: ignoreCase } : undefined,
        city: city ? { equals: escapeLike(city), mode: ignoreCase } : undefined,
        eventDate: { gte: dateFrom, lte: dateTo },
        AND: words.map(escapeLike).map((word) => ({
          OR: [
            { title: { contains: word, mode: ignoreCase } },
            { description: { contains: word, mode: ignoreCase } },
          ],
        })),
      },
      include,
      orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }],
    });
    return ads.map(toAd);
  }

  async findByOwner(ownerId: string): Promise<Ad[]> {
    const ads = await this.client.ad.findMany({
      where: { ownerId },
      include,
      orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }],
    });
    return ads.map(toAd);
  }

  async findPhoto(adId: string): Promise<Photo | null> {
    const photo = await this.client.adPhoto.findUnique({ where: { adId } });
    // У базу потрапляють лише типи, перевірені `validatePhoto`.
    return photo && { mimeType: photo.mimeType as Photo["mimeType"], data: photo.data };
  }
}

export const adRepository: AdRepository = new PrismaAdRepository(prisma);
