import type { Ad, AdInput } from "./ad";
import type { SearchFilters } from "./ad-search";
import type { Photo } from "./photo";

export interface AdRepository {
  create(ownerId: string, data: AdInput, photo?: Photo): Promise<Ad>;
  /** `ownerId` входить в умову запису: чужий запис не зміниться навіть при помилці вище. */
  update(id: string, ownerId: string, data: AdInput): Promise<Ad>;
  delete(id: string, ownerId: string): Promise<void>;
  findById(id: string): Promise<Ad | null>;
  search(filters: SearchFilters): Promise<Ad[]>;
  findByOwner(ownerId: string): Promise<Ad[]>;
  findPhoto(adId: string): Promise<Photo | null>;
}
