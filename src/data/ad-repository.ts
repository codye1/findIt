import "server-only";
import { prisma } from "@/data/prisma";
import { AdNotFoundError, type Ad, type AdInput } from "@/domain/ad";
import type { AdRepository } from "@/domain/ad-repository";
import type { Photo } from "@/domain/photo";
import type { PrismaClient } from "@/generated/prisma/client";

/** Разом з оголошенням читається лише факт наявності фото, без його вмісту. */
const include = { photo: { select: { adId: true } } } as const;

function toAd<T extends { photo: object | null }>({ photo, ...ad }: T) {
  return { ...ad, hasPhoto: photo !== null };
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
    const [ad] = await this.client.ad.updateManyAndReturn({ where: { id, ownerId }, data });
    if (!ad) throw new AdNotFoundError();
    const photoCount = await this.client.adPhoto.count({ where: { adId: id } });
    return { ...ad, hasPhoto: photoCount > 0 };
  }

  async delete(id: string, ownerId: string): Promise<void> {
    const { count } = await this.client.ad.deleteMany({ where: { id, ownerId } });
    if (count === 0) throw new AdNotFoundError();
  }

  async findById(id: string): Promise<Ad | null> {
    const ad = await this.client.ad.findUnique({ where: { id }, include });
    return ad && toAd(ad);
  }

  async findAll(): Promise<Ad[]> {
    const ads = await this.client.ad.findMany({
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
