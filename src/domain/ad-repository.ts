import type { Ad, AdInput } from "./ad";

export interface AdRepository {
  create(ownerId: string, data: AdInput): Promise<Ad>;
  /** `ownerId` входить в умову запису: чужий запис не зміниться навіть при помилці вище. */
  update(id: string, ownerId: string, data: AdInput): Promise<Ad>;
  delete(id: string, ownerId: string): Promise<void>;
  findById(id: string): Promise<Ad | null>;
  findAll(): Promise<Ad[]>;
}
