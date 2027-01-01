import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Bezpośredni adres Prisma Postgres ma mały limit połączeń. Aplikacja idzie
// przez adres z pulą; hasło i baza są te same. Migracje dalej używają DIRECT_URL.
export function pooledUrl(url: string | undefined) {
  return url?.replace(/@db\.prisma\.io(?=[:/])/, "@pooled.db.prisma.io");
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString: pooledUrl(process.env.DATABASE_URL),
      // Na Vercelu działa wiele kopii serwera naraz, a baza ma limit połączeń,
      // więc każda kopia używa jednego i szybko je oddaje.
      max: 1,
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: 10_000,
    }),
  });

if (process.env.NODE_ENV != "production") globalForPrisma.prisma = prisma;

/** Ponawia odczyt, gdy baza chwilowo nie odpowiada. Tylko do odczytów. */
export async function withRetry<T>(read: () => Promise<T>): Promise<T> {
  for (const delay of [300, 1000]) {
    try {
      return await read();
    } catch (error) {
      console.warn("Odczyt z bazy nie wyszedł, ponawiam:", error);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  return read();
}
