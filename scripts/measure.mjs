// NFR-01: час повної відповіді застосунку на тестовій базі. Потрібні `npm run build` і `npm run seed:test`.
import { spawn } from "node:child_process";
import { testDatabaseUrl } from "./test-db.mjs";

const PORT = 3200;
const RUNS = 5;
const base = `http://localhost:${PORT}`;

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
  env: { ...process.env, DATABASE_URL: testDatabaseUrl().href, BETTER_AUTH_URL: base },
  stdio: "ignore",
});

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) break;
    try {
      await (await fetch(`${base}/sign-in`)).text();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error("Застосунок не запустився");
}

/** `check` гарантує, що виміряно саме сторінку з результатом, а не помилку. */
async function measure(label, path, limitMs, check) {
  const times = [];
  let found;
  for (let run = 0; run < RUNS; run++) {
    const start = performance.now();
    const response = await fetch(base + path);
    const html = await response.text();
    times.push(performance.now() - start);
    found = check(html);
    if (!response.ok || !found) throw new Error(`${label}: неочікувана відповідь ${response.status}`);
  }
  times.sort((a, b) => a - b);
  const max = times.at(-1);
  console.log(
    `${max <= limitMs ? "OK " : "FAIL"} ${label}: медіана ${Math.round(times[RUNS >> 1])} мс, ` +
      `максимум ${Math.round(max)} мс (ліміт ${limitMs}), результатів: ${found}`,
  );
  if (max > limitMs) process.exitCode = 1;
}

const count = (pattern) => (html) => new Set(html.match(pattern)).size;
const ads = count(/href="\/ads\/seed-\d+"/g);

try {
  await waitForServer();
  await measure("Усі оголошення", "/ads", 2000, ads);
  await measure("Пошук за словом", `/ads?q=${encodeURIComponent("гаманець")}`, 2000, ads);
  await measure(
    "Пошук з усіма фільтрами",
    `/ads?${new URLSearchParams({ q: "чорний", type: "LOST", category: "Особисті речі", city: "Київ", from: "2026-01-01", to: "2026-12-31" })}`,
    2000,
    ads,
  );
  await measure("Зіставлення", "/ads/seed-0", 5000, count(/href="\/ads\/seed-[1-9]\d*"/g));
} finally {
  server.kill();
}
