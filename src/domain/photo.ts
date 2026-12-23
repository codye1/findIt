export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const PHOTO_TOO_LARGE_MESSAGE = "Фото має бути не більшим за 5 МБ.";

export interface Photo {
  mimeType: (typeof PHOTO_TYPES)[number];
  data: Uint8Array<ArrayBuffer>;
}

export type PhotoValidationResult =
  | { success: true; photo: Photo }
  | { success: false; error: string };

/** Тип визначається за вмістом: назві файлу та заголовку від браузера довіряти не можна. */
function detectType(data: Uint8Array): Photo["mimeType"] | null {
  const startsWith = (bytes: number[], offset = 0) =>
    bytes.every((byte, index) => data[offset + index] === byte);

  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  // "RIFF"....“WEBP”
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) {
    return "image/webp";
  }
  return null;
}

export function validatePhoto(data: Uint8Array<ArrayBuffer>): PhotoValidationResult {
  if (data.length > PHOTO_MAX_BYTES) return { success: false, error: PHOTO_TOO_LARGE_MESSAGE };

  const mimeType = detectType(data);
  if (!mimeType) return { success: false, error: "Підтримуються лише JPEG, PNG або WebP." };

  return { success: true, photo: { mimeType, data } };
}
