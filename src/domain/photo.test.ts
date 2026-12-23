import { describe, expect, it } from "vitest";
import { PHOTO_MAX_BYTES, validatePhoto } from "./photo";

const PNG_HEADER = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

describe("validatePhoto", () => {
  it("визначає тип зображення за вмістом", () => {
    const result = validatePhoto(new Uint8Array(PNG_HEADER));

    expect(result).toMatchObject({ success: true, photo: { mimeType: "image/png" } });
  });

  it("відхиляє файл, який не є зображенням", () => {
    const result = validatePhoto(new TextEncoder().encode("<svg onload=alert(1)>"));

    expect(result.success).toBe(false);
  });

  it("відхиляє завелике фото", () => {
    const data = new Uint8Array(PHOTO_MAX_BYTES + 1);
    data.set(PNG_HEADER);

    expect(validatePhoto(data).success).toBe(false);
  });
});
