import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await db.user.findUnique({ where: { id: session.id } });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const referralCount = await db.user.count({ where: { referredBy: user.id } });
    const activeReferrals = await db.user.count({ where: { referredBy: user.id, isActive: true } });
    const totalCommissionEarned = await db.transaction.aggregate({
      where: { type: 'COMMISSION', userId: user.id, status: 'COMPLETED' },
      _sum: { amount: true },
    });
    const pendingCommission = await db.transaction.aggregate({
      where: { type: 'COMMISSION', userId: user.id, status: 'PENDING' },
      _sum: { amount: true },
    });
    const unreadNotifications = await db.notification.count({ where: { userId: user.id, isRead: false } });
    const openTickets = await db.ticket.count({ where: { userId: user.id, status: { in: ['OPEN', 'IN_PROGRESS'] } } });
    const recentTransactions = await db.transaction.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
    const recentReferrals = await db.user.findMany({
      where: { referredBy: user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, name: true, createdAt: true },
    });

    // Get effective commission rate
    let globalRate = 5;
    try {
      const globalSetting = await db.siteSetting.findUnique({ where: { key: 'globalCommissionRate' } });
      if (globalSetting) globalRate = parseFloat(globalSetting.value);
    } catch (e) { console.error('Settings error:', e); }
    const effectiveRate = user.commissionRate !== null ? user.commissionRate : globalRate;

    // Monthly earnings for chart
    const now = new Date();
    const monthlyEarnings: Array<{month: string, amount: number}> = [];
    try {
      const threeStr = new Date(now.getFullYear(), now.getMonth() - 2, 1).toISOString();
      const rows = await db.$queryRawUnsafe(`
        SELECT strftime('%Y-%m', "createdAt") as month, SUM("amount") as amount
        FROM "Transaction"
        WHERE "userId" = '${user.id}' AND "type" = 'COMMISSION' AND "status" = 'COMPLETED' AND "createdAt" >= '${threeStr}'
        GROUP BY strftime('%Y-%m', "createdAt")
        ORDER BY month
      `);
      monthlyEarnings.push(...(rows as any[]));
    } catch (e) { console.error('Monthly earnings error:', e); }

    return NextResponse.json({
      balance: user.balance,
      totalEarnings: user.totalEarnings,
      referralCode: user.referralCode,
      referralCount,
      activeReferrals,
      effectiveRate,
      totalCommissionEarned: totalCommissionEarned._sum.amount || 0,
      pendingCommission: pendingCommission._sum.amount || 0,
      unreadNotifications,
      openTickets,
      recentTransactions,
      recentReferrals,
      monthlyEarnings,
    });
  } catch (error) {
    console.error('User dashboard error:', error);
    return NextResponse.json({ error: 'خطا در دریافت اطلاعات', detail: String(error) }, { status: 500 });
  }
}