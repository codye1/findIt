-- CreateEnum
CREATE TYPE "ContactType" AS ENUM ('EMAIL', 'TELEGRAM', 'PHONE', 'OTHER');

-- Наявні оголошення нічого не втрачають: вони отримують позначку «Контакт не вказано»
-- (CONTACT_NOT_SPECIFIED у src/domain/contact.ts), яку власник замінює під час редагування.
ALTER TABLE "Ad"
  ADD COLUMN "contactType" "ContactType" NOT NULL DEFAULT 'OTHER',
  ADD COLUMN "contactValue" TEXT NOT NULL DEFAULT 'Контакт не вказано';

-- Для нових записів контакт обов'язковий, значення за замовчуванням не потрібні.
ALTER TABLE "Ad"
  ALTER COLUMN "contactType" DROP DEFAULT,
  ALTER COLUMN "contactValue" DROP DEFAULT;
