
import dotenv from "dotenv";
import path from "path";

// Load .env and override any old environment variables from PM2
dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
  override: true,
});

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Database connection
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

// Prisma PostgreSQL adapter
const adapter = new PrismaPg({
  connectionString,
  max: 1,
});

// Prevent multiple PrismaClient instances
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error"]
        : ["error"],
  });

// Prisma model checks
console.log("PRISMA CART:", typeof prisma.cart);
console.log("PRISMA CART ITEM:", typeof prisma.cartItem);
console.log("PRISMA WISHLIST:", typeof prisma.wishlist);
console.log("PRISMA WISHLIST ITEM:", typeof prisma.wishlistItem);

// Store Prisma instance in development
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
