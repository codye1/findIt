import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { findOwnAds } from "@/domain/ad-access";
import { createAd, deleteAd, updateAd } from "./ad-actions";

const repository = vi.hoisted(() => ({
  create: vi.fn(),
  findById: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  findByOwner: vi.fn(),
}));

vi.mock("@/data/ad-repository", () => ({ adRepository: repository }));
vi.mock("@/data/auth-session", () => ({
  getServerSession: async () => ({ user: { id: "intruder" } }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

function formFor(id: string): FormData {
  const formData = new FormData();
  formData.set("id", id);
  // Підроблений власник із форми має ігноруватися.
  formData.set("ownerId", "owner");
  return formData;
}

describe("дії з чужим оголошенням", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    repository.findById.mockResolvedValue({ id: "ad-1", ownerId: "owner" });
  });

  it("не дозволяє його ні редагувати, ні видалити", async () => {
    const state = await updateAd({}, formFor("ad-1"));

    expect(state.message).toBe("Ви можете редагувати лише власні оголошення.");
    expect(repository.update).not.toHaveBeenCalled();

    const deletion = await deleteAd({}, formFor("ad-1"));

    expect(deletion.message).toBe("Ви можете видаляти лише власні оголошення.");
    expect(repository.delete).not.toHaveBeenCalled();

    // «Мої оголошення»: запит лише за власником із сесії, для гостя запиту немає.
    expect(await findOwnAds(repository, undefined)).toBeNull();
    expect(repository.findByOwner).not.toHaveBeenCalled();
    await findOwnAds(repository, "intruder");
    expect(repository.findByOwner).toHaveBeenCalledExactlyOnceWith("intruder");
  });
});

describe("помилка запису", () => {
  it("показує повідомлення, зберігає введене й не переходить далі", async () => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    repository.create.mockRejectedValue(new Error("connection lost"));
    const formData = new FormData();
    const values = {
      type: "LOST",
      title: "Гаманець",
      description: "Чорний",
      category: "Речі",
      city: "Київ",
      place: "",
      eventDate: "2026-01-01",
      contactType: "PHONE",
      contactValue: "+380501234567",
    };
    for (const [key, value] of Object.entries(values)) formData.set(key, value);

    const state = await createAd({}, formData);

    expect(repository.create).toHaveBeenCalledOnce();
    expect(state).toEqual({ message: "Не вдалося зберегти оголошення. Спробуйте ще раз.", values });
    expect(redirect).not.toHaveBeenCalled();
  });
});
