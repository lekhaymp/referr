import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await db.user.findUnique({ where: { id: session.id } });
    if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const referrals = await db.user.findMany({
      where: { referredBy: user.id },
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, phone: true, isActive: true, createdAt: true },
    });

    // Earnings from each referral
    const referralEarnings: Array<{referrerId: string, total: number}> = [];
    try {
      referralEarnings.push(...await db.$queryRawUnsafe(`
        SELECT "referrerId", SUM("commission") as total
        FROM "Transaction"
        WHERE "referrerId" = '${user.id}' AND "type" = 'COMMISSION' AND "status" = 'COMPLETED'
        GROUP BY "referrerId"
      `));
    } catch (e) { /* no earnings yet */ }

    return NextResponse.json({
      referralCode: user.referralCode,
      referralCount: referrals.length,
      referrals,
      referralEarnings,
    });
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}
