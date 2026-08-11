import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));

  const admin = await prisma.user.upsert({
    where: { phone: '09999999999' },
    update: {},
    create: {
      name: 'مدیر سیستم',
      phone: '09999999999',
      password: hashedPassword,
      role: 'ADMIN',
      referralCode: code,
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: 'globalCommissionRate' },
    update: {},
    create: { key: 'globalCommissionRate', value: '5' },
  });

  await prisma.siteSetting.upsert({
    where: { key: 'siteName' },
    update: {},
    create: { key: 'siteName', value: 'سوپرمارکت رفاه' },
  });

  console.log('Admin created:', { id: admin.id, phone: admin.phone, referralCode: admin.referralCode });
  console.log('Login: 09999999999 / admin123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
