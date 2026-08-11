import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();
async function test() {
  try {
    const settings = await db.siteSetting.findMany();
    console.log('Settings:', JSON.stringify(settings));
    const users = await db.user.findMany({ select: { id: true, name: true, phone: true, role: true } });
    console.log('Users:', JSON.stringify(users));
  } catch (e) { console.error('ERR:', e); }
  await db.$disconnect();
}
test();
