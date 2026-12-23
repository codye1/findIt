import { describe, expect, it } from "vitest";
import { PHOTO_MAX_BYTES, validatePhoto } from "./photo";

const PNG_HEADER = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

describe("validatePhoto", () => {
  it("приймає зображення за вмістом і відхиляє інші та завеликі файли", () => {
    const result = validatePhoto(new Uint8Array(PNG_HEADER));

    expect(result).toMatchObject({ success: true, photo: { mimeType: "image/png" } });
    expect(validatePhoto(new TextEncoder().encode("<svg onload=alert(1)>")).success).toBe(false);

    const tooLarge = new Uint8Array(PHOTO_MAX_BYTES + 1);
    tooLarge.set(PNG_HEADER);
    expect(validatePhoto(tooLarge).success).toBe(false);
  });
});
