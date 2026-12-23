import type { Ad } from "./ad";
import type { AdRepository } from "./ad-repository";

export function isAdOwner(ad: Pick<Ad, "ownerId">, userId: string | undefined): boolean {
  return userId !== undefined && ad.ownerId === userId;
}

/** `userId` береться лише із сесії. `null` — гість, запиту до даних немає. */
export async function findOwnAds(
  repository: Pick<AdRepository, "findByOwner">,
  userId: string | undefined,
): Promise<Ad[] | null> {
  return userId === undefined ? null : repository.findByOwner(userId);
}
