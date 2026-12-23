export type ContactType = "EMAIL" | "TELEGRAM" | "PHONE" | "OTHER";

export const CONTACT_TYPE_LABELS: Record<ContactType, string> = {
  EMAIL: "Email",
  TELEGRAM: "Telegram",
  PHONE: "Телефон",
  OTHER: "Інше",
};

/** Значення для оголошень, створених до появи контактів (див. міграцію `ad_contact`). */
export const CONTACT_NOT_SPECIFIED = "Контакт не вказано";

const FORMATS: Record<ContactType, { pattern: RegExp; error: string }> = {
  EMAIL: { pattern: /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/, error: "Вкажіть коректний email." },
  TELEGRAM: {
    pattern: /^@[A-Za-z0-9_]{5,32}$/,
    error: "Telegram у вигляді @username: 5–32 латинські літери, цифри або _.",
  },
  PHONE: { pattern: /^\+?\d{7,15}$/, error: "Телефон: 7–15 цифр без пробілів, можна з + на початку." },
  OTHER: { pattern: /\S/, error: "Вкажіть контактні дані." },
};

export function isContactType(value: string): value is ContactType {
  return Object.hasOwn(CONTACT_TYPE_LABELS, value);
}

/** `value` уже без пробілів по краях. Повертає текст помилки або `null`. */
export function getContactError(type: ContactType, value: string): string | null {
  const { pattern, error } = FORMATS[type];
  return pattern.test(value) && value !== CONTACT_NOT_SPECIFIED ? null : error;
}

/** Посилання для зв'язку; для довільного тексту — `null`. */
export function getContactHref(type: ContactType, value: string): string | null {
  // Старе чи зіпсоване значення не перетворюється на посилання.
  if (getContactError(type, value)) return null;

  if (type === "EMAIL") return `mailto:${encodeURIComponent(value).replace("%40", "@")}`;
  if (type === "TELEGRAM") return `https://t.me/${value.slice(1)}`;
  if (type === "PHONE") return `tel:${value}`;
  return null;
}
