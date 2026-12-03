import "dotenv/config";

import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema",

  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/schema/seed.ts",
  },

  datasource: {
    url: process.env.DIRECT_URL || process.env.DATABASE_URL || "",
  },
});