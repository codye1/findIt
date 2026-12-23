import { getContactError, isContactType, type ContactType } from "./contact";

export type AdType = "LOST" | "FOUND";

export const AD_TYPE_LABELS: Record<AdType, string> = {
  LOST: "Загублено",
  FOUND: "Знайдено",
};

export const AD_LIMITS = {
  title: 100,
  description: 2000,
  category: 60,
  city: 80,
  place: 150,
  contactValue: 200,
} as const;

/** «Сьогодні» визначається за часом України, а не за UTC сервера. */
const APP_TIME_ZONE = "Europe/Kyiv";

export interface AdInput {
  type: AdType;
  title: string;
  description: string;
  category: string;
  city: string;
  place: string | null;
  eventDate: Date;
  contactType: ContactType;
  contactValue: string;
}

export interface Ad extends AdInput {
  id: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
  hasPhoto: boolean;
}

export type AdFormValues = Record<keyof AdInput, string>;

export type AdField = keyof AdFormValues;

export type AdFieldErrors = Partial<Record<AdField | "photo", string>>;

export type AdValidationResult =
  | { success: true; data: AdInput }
  | { success: false; errors: AdFieldErrors };

export class AdNotFoundError extends Error {
  constructor() {
    super("Ad not found");
    this.name = "AdNotFoundError";
  }
}

export function getTodayIsoDate(now: Date = new Date()): string {
  // Локаль en-CA форматує дату як YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(now);
}

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const date = new Date(`${value}T00:00:00.000Z`);
  // Відсіює неіснуючі дати на кшталт 2026-02-30.
  return !Number.isNaN(date.getTime()) && toIsoDate(date) === value ? date : null;
}

export function validateAdInput(values: AdFormValues, now: Date = new Date()): AdValidationResult {
  const errors: AdFieldErrors = {};

  const readText = (field: keyof typeof AD_LIMITS, requiredMessage?: string) => {
    const value = values[field].trim();
    if (!value && requiredMessage) {
      errors[field] = requiredMessage;
    } else if (value.length > AD_LIMITS[field]) {
      errors[field] = `Не більше ${AD_LIMITS[field]} символів.`;
    }
    return value;
  };

  const title = readText("title", "Вкажіть назву.");
  const description = readText("description", "Вкажіть опис.");
  const category = readText("category", "Вкажіть категорію.");
  const city = readText("city", "Вкажіть населений пункт.");
  const place = readText("place");
  const contactValue = readText("contactValue", "Вкажіть контактні дані.");

  const contactType = isContactType(values.contactType) ? values.contactType : null;
  if (!contactType) {
    errors.contactType = "Оберіть спосіб контакту.";
  } else if (contactValue && !errors.contactValue) {
    const contactError = getContactError(contactType, contactValue);
    if (contactError) errors.contactValue = contactError;
  }

  const type = values.type === "LOST" || values.type === "FOUND" ? values.type : null;
  if (!type) errors.type = "Оберіть тип оголошення.";

  const eventDate = parseIsoDate(values.eventDate);
  if (!eventDate) {
    errors.eventDate = "Вкажіть коректну дату події.";
  } else if (values.eventDate > getTodayIsoDate(now)) {
    errors.eventDate = "Дата події не може бути в майбутньому.";
  }

  if (!type || !eventDate || !contactType || Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      type,
      title,
      description,
      category,
      city,
      place: place || null,
      eventDate,
      contactType,
      contactValue,
    },
  };
}
