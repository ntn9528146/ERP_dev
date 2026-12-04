import * as PrismaPkg from '@prisma/client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PrismaClientLike = Record<string, any>;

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

export const prisma: PrismaClientLike = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
