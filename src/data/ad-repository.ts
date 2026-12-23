import "server-only";
import { prisma } from "@/data/prisma";
import { AdNotFoundError, type Ad, type AdInput } from "@/domain/ad";
import type { AdRepository } from "@/domain/ad-repository";
import type { PrismaClient } from "@/generated/prisma/client";

export class PrismaAdRepository implements AdRepository {
  constructor(private readonly client: PrismaClient) {}

  create(ownerId: string, data: AdInput): Promise<Ad> {
    return this.client.ad.create({ data: { ...data, ownerId } });
  }

  async update(id: string, ownerId: string, data: AdInput): Promise<Ad> {
    const [ad] = await this.client.ad.updateManyAndReturn({ where: { id, ownerId }, data });
    if (!ad) throw new AdNotFoundError();
    return ad;
  }

  async delete(id: string, ownerId: string): Promise<void> {
    const { count } = await this.client.ad.deleteMany({ where: { id, ownerId } });
    if (count === 0) throw new AdNotFoundError();
  }

  findById(id: string): Promise<Ad | null> {
    return this.client.ad.findUnique({ where: { id } });
  }

  findAll(): Promise<Ad[]> {
    return this.client.ad.findMany({ orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }] });
  }
}

export const adRepository: AdRepository = new PrismaAdRepository(prisma);
