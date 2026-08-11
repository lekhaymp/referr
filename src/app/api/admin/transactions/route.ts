import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { userId, amount, description, referrerCode } = await req.json();
    if (!userId || !amount || amount <= 0) return NextResponse.json({ error: 'اطلاعات ناقص است' }, { status: 400 });

    // Find referrer if code provided
    let referrerId: string | null = null;
    let commission = 0;
    if (referrerCode) {
      const referrer = await db.user.findUnique({ where: { referralCode: referrerCode } });
      if (referrer) {
        referrerId = referrer.id;
        const globalSetting = await db.siteSetting.findUnique({ where: { key: 'globalCommissionRate' } });
        const globalRate = globalSetting ? parseFloat(globalSetting.value) : 5;
        const rate = referrer.commissionRate !== null ? referrer.commissionRate : globalRate;
        commission = amount * (rate / 100);
      }
    }

    // If user has a referrer, calculate commission
    if (!referrerId) {
      const purchaser = await db.user.findUnique({ where: { id: userId } });
      if (purchaser?.referredBy) {
        referrerId = purchaser.referredBy;
        const referrer = await db.user.findUnique({ where: { id: referrerId } });
        if (referrer) {
          const globalSetting = await db.siteSetting.findUnique({ where: { key: 'globalCommissionRate' } });
          const globalRate = globalSetting ? parseFloat(globalSetting.value) : 5;
          const rate = referrer.commissionRate !== null ? referrer.commissionRate : globalRate;
          commission = amount * (rate / 100);
        }
      }
    }

    const transaction = await db.$transaction([
      db.transaction.create({
        data: { userId, type: 'PURCHASE', amount, description: description || 'خرید', referrerId, commission, status: 'COMPLETED' },
      }),
      ...(referrerId && commission > 0 ? [
        db.user.update({ where: { id: referrerId }, data: { balance: { increment: commission }, totalEarnings: { increment: commission } } }),
        db.transaction.create({
          data: { userId: referrerId, type: 'COMMISSION', amount: commission, description: `کمیسیون از خرید ${description || 'مشتری'}`, referrerId, commission, status: 'COMPLETED' },
        }),
      ] : []),
    ]);

    return NextResponse.json({ success: true, transaction: transaction[0], commission });
  } catch (error) {
    console.error('Create transaction error:', error);
    return NextResponse.json({ error: 'خطا در ثبت خرید' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const type = searchParams.get('type') || '';
    const where: any = {};
    if (type) where.type = type;
    const [transactions, total] = await Promise.all([
      db.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { user: { select: { name: true, phone: true } } },
      }),
      db.transaction.count({ where }),
    ]);
    return NextResponse.json({ transactions, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}
