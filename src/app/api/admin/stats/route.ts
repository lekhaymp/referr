import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    const totalUsers = await db.user.count({ where: { role: 'USER' } });
    const onlineUsers = await db.user.count({ where: { role: 'USER', isOnline: true } });
    const totalPurchases = await db.transaction.count({ where: { type: 'PURCHASE', status: 'COMPLETED' } });
    const totalRevenue = await db.transaction.aggregate({ where: { type: 'PURCHASE', status: 'COMPLETED' }, _sum: { amount: true } });
    const totalCommissions = await db.transaction.aggregate({ where: { type: 'COMMISSION', status: 'COMPLETED' }, _sum: { amount: true } });
    const openTickets = await db.ticket.count({ where: { status: 'OPEN' } });
    const pendingReviews = await db.review.count({ where: { status: 'PENDING' } });
    const totalWithdrawals = await db.transaction.aggregate({ where: { type: 'WITHDRAWAL' }, _sum: { amount: true } });

    const monthlyData: Array<{month: string, revenue: number, commissions: number}> = [];
    try {
      const now = new Date();
      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1).toISOString();
      monthlyData.push(...await db.$queryRawUnsafe(`
        SELECT 
          strftime('%Y-%m', "createdAt") as month,
          SUM(CASE WHEN "type" = 'PURCHASE' AND "status" = 'COMPLETED' THEN "amount" ELSE 0 END) as revenue,
          SUM(CASE WHEN "type" = 'COMMISSION' AND "status" = 'COMPLETED' THEN "amount" ELSE 0 END) as commissions
        FROM "Transaction"
        WHERE "createdAt" >= '${sixMonthsAgo}'
        GROUP BY strftime('%Y-%m', "createdAt")
        ORDER BY month
      `));
    } catch (e) { console.error('Monthly data error:', e); }

    const recentUsers = await db.user.findMany({
      where: { role: 'USER' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, name: true, phone: true, referralCode: true, createdAt: true, isOnline: true },
    });

    const recentTransactions = await db.transaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { user: { select: { name: true, phone: true } } },
    });

    const topReferrers: Array<{id: string, name: string, referralCode: string, totalEarnings: number, referralCount: number}> = [];
    try {
      topReferrers.push(...await db.$queryRawUnsafe(`
        SELECT u."id", u."name", u."referralCode", u."totalEarnings", COUNT(r."id") as referralCount
        FROM "User" u
        LEFT JOIN "User" r ON r."referredBy" = u."id"
        WHERE u."role" = 'USER'
        GROUP BY u."id"
        ORDER BY u."totalEarnings" DESC
        LIMIT 5
      `));
    } catch (e) { console.error('Top referrers error:', e); }

    return NextResponse.json({
      totalUsers,
      onlineUsers,
      totalPurchases,
      totalRevenue: totalRevenue._sum.amount || 0,
      totalCommissions: totalCommissions._sum.amount || 0,
      openTickets,
      pendingReviews,
      totalWithdrawals: totalWithdrawals._sum.amount || 0,
      monthlyData,
      recentUsers,
      recentTransactions,
      topReferrers,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'خطا در دریافت آمار' }, { status: 500 });
  }
}
