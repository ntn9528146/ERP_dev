import * as PrismaPkg from '@prisma/client';

type PrismaClientLike = Record<string, unknown>;

const PrismaClientCtor = (
  PrismaPkg as unknown as { PrismaClient?: new (opts?: unknown) => PrismaClientLike }
).PrismaClient;

const globalForPrisma = global as unknown as { prisma?: PrismaClientLike };

function createPrismaClient(): PrismaClientLike {
  if (PrismaClientCtor) {
    return new PrismaClientCtor({ log: ['error'] });
  }
  return new Proxy(
    {},
    {
      get() {
        throw new Error('PrismaClient is not initialized. Run prisma generate.');
      },
    }
  );
}

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
