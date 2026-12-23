import "dotenv/config";

/** Адреса окремої тестової бази: та сама, що в DATABASE_URL, із суфіксом `_test`. */
export function testDatabaseUrl() {
  const url = new URL(process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL);
  if (!process.env.TEST_DATABASE_URL) url.pathname += "_test";
  // Захист від випадкового очищення робочої бази.
  if (!url.pathname.endsWith("_test")) {
    throw new Error("Назва тестової бази має закінчуватися на _test");
  }
  return url;
}
