import type { Ad } from "./ad";

export function isAdOwner(ad: Pick<Ad, "ownerId">, userId: string | undefined): boolean {
  return userId !== undefined && ad.ownerId === userId;
}
