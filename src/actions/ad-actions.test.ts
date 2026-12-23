import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteAd, updateAd } from "./ad-actions";

const repository = vi.hoisted(() => ({
  findById: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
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

  it("не дозволяє його редагувати", async () => {
    const state = await updateAd({}, formFor("ad-1"));

    expect(state.message).toBe("Ви можете редагувати лише власні оголошення.");
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("не дозволяє його видалити", async () => {
    const state = await deleteAd({}, formFor("ad-1"));

    expect(state.message).toBe("Ви можете видаляти лише власні оголошення.");
    expect(repository.delete).not.toHaveBeenCalled();
  });
});
