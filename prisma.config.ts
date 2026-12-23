import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Порожнє значення дозволяє `prisma generate` під час `npm install`, коли .env ще немає.
    url: process.env.DATABASE_URL ?? "",
  },
});
