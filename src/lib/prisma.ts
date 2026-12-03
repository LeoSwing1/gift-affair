/**
 * Database access that degrades instead of crashing.
 *
 * The storefront must render before the client has a database — so if
 * `prisma generate` has not been run, or DATABASE_URL is unset, `getPrisma()`
 * returns null and every caller falls back to the bundled catalogue.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Client = any;

const globalForPrisma = globalThis as unknown as {
  prisma?: Client;
  prismaUnavailable?: boolean;
};

export function getPrisma(): Client | null {
  if (globalForPrisma.prismaUnavailable) return null;
  if (globalForPrisma.prisma) return globalForPrisma.prisma;
  if (!process.env.DATABASE_URL) {
    globalForPrisma.prismaUnavailable = true;
    return null;
  }
  try {
    // required lazily so a missing generated client cannot break the import graph
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaClient } = require("@prisma/client");
    const client = new PrismaClient();
    globalForPrisma.prisma = client;
    return client;
  } catch {
    globalForPrisma.prismaUnavailable = true;
    return null;
  }
}

/** True when a real database is wired up. */
export const hasDatabase = () => getPrisma() !== null;

/* Prisma's generated types are unavailable until `prisma generate` runs,
   so callers annotate their callbacks with these deliberately loose aliases. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Tx = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = any;
