import { PrismaClient } from "@prisma/client";
import { databaseUrlWithTimeouts } from "./database-config";

declare global {
  var prisma: PrismaClient | undefined;
}

const databaseUrl = databaseUrlWithTimeouts(process.env.DATABASE_URL);

export const db =
  globalThis.prisma ||
  new PrismaClient(
    databaseUrl ? { datasources: { db: { url: databaseUrl } } } : undefined,
  );

if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = db;
}
