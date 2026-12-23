// Створює тестову базу (якщо немає), застосовує міграції та записує 1000 оголошень.
import { execSync } from "node:child_process";
import pg from "pg";
import { testDatabaseUrl } from "./test-db.mjs";

const AD_COUNT = 1000;
const url = testDatabaseUrl();
const databaseName = url.pathname.slice(1);

const adminUrl = new URL(url);
adminUrl.pathname = "/postgres";
const admin = new pg.Client({ connectionString: adminUrl.href });
await admin.connect();
const exists = await admin.query("select 1 from pg_database where datname = $1", [databaseName]);
if (exists.rowCount === 0) await admin.query(`create database "${databaseName.replaceAll('"', '""')}"`);
await admin.end();

execSync("npx prisma migrate deploy", {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: url.href },
});

const items = ["гаманець", "ключі", "телефон", "паспорт", "рюкзак", "парасоля", "окуляри", "навушники", "годинник", "шарф"];
const colors = ["чорний", "білий", "червоний", "синій", "зелений", "сірий", "коричневий"];
const details = ["брелок", "чохол", "подряпина", "напис", "кишеня", "застібка", "наліпка", "ремінець", "замок", "візерунок", "обкладинка", "кільце"];
const categories = ["Особисті речі", "Ключі", "Електроніка", "Документи", "Одяг"];
const cities = ["Київ", "Львів", "Одеса", "Харків", "Ужгород"];
const places = [null, "вокзал", "парк", "ринок", "університет"];
const contacts = [
  (i) => ["EMAIL", `seed${i}@example.com`],
  (i) => ["TELEGRAM", `@seed_user_${i}`],
  (i) => ["PHONE", `+38000${String(i).padStart(7, "0")}`],
  (i) => ["OTHER", `Вигаданий контакт №${i}`],
];

// Значення залежать лише від номера, тому набір однаковий при кожному запуску.
const pick = (list, index) => list[index % list.length];
const rows = Array.from({ length: AD_COUNT }, (_, i) => {
  // Сусідні LOST і FOUND описують схожу річ, щоб зіставлення мало результати.
  const pair = Math.floor(i / 2);
  const item = pick(items, pair);
  const color = pick(colors, pair * 3);
  const extra = [0, 1, 2, 3, 4, 5].map((n) => pick(details, pair * (n + 2) + n));
  const [contactType, contactValue] = pick(contacts, i)(i);
  return {
    contactType,
    contactValue,
    id: `seed-${i}`,
    ownerId: "seed-owner",
    type: i % 2 === 0 ? "LOST" : "FOUND",
    title: `${color} ${item} №${pair}`,
    description: `${i % 2 === 0 ? "Загублено" : "Знайдено"} ${color} ${item}. Особливі ознаки: ${extra.join(", ")}.`,
    category: pick(categories, pair),
    city: pick(cities, pair * 7),
    place: pick(places, pair * 3),
    eventDate: new Date(Date.UTC(2026, 0, 1 + ((pair * 5 + (i % 2)) % 330))).toISOString().slice(0, 10),
    updatedAt: new Date().toISOString(),
  };
});

const db = new pg.Client({ connectionString: url.href });
await db.connect();
await db.query("begin");
// Видаляються всі користувачі тестової бази разом з їхніми оголошеннями.
await db.query('delete from "User"');
await db.query(
  'insert into "User" (id, name, email, "updatedAt") values ($1, $2, $3, now())',
  ["seed-owner", "Тестовий власник", "seed-owner@example.com"],
);
await db.query('insert into "Ad" select * from jsonb_populate_recordset(null::"Ad", $1::jsonb)', [
  JSON.stringify(rows.map((row) => ({ ...row, createdAt: row.updatedAt }))),
]);
await db.query("commit");
const { rows: [{ count }] } = await db.query('select count(*)::int as count from "Ad"');
await db.end();
console.log(`База ${databaseName}: ${count} оголошень.`);
