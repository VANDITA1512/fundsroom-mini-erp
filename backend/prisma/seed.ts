import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Admin123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@fundsroom.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@fundsroom.com',
      password: passwordHash,
      role: 'ADMIN',
    },
  });

  const roles = ['SALES', 'WAREHOUSE', 'ACCOUNTS'];
  for (const role of roles) {
    await prisma.user.upsert({
      where: { email: `${role.toLowerCase()}@fundsroom.com` },
      update: {},
      create: {
        name: `${role.toLowerCase()} user`,
        email: `${role.toLowerCase()}@fundsroom.com`,
        password: passwordHash,
        role,
      },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
