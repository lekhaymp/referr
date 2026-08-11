import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    const where: any = { role: 'USER' };
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { phone: { contains: search } },
        { referralCode: { contains: search } },
      ];
    }
    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;
    if (status === 'online') where.isOnline = true;

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: { id: true, name: true, phone: true, email: true, referralCode: true, commissionRate: true, balance: true, totalEarnings: true, isActive: true, isOnline: true, lastSeen: true, createdAt: true },
      }),
      db.user.count({ where }),
    ]);

    return NextResponse.json({ users, total, page, limit, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Admin users error:', error);
    return NextResponse.json({ error: 'خطا در دریافت لیست کاربران' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { userId, name, isActive, commissionRate, balance } = await req.json();
    const data: any = {};
    if (name !== undefined) data.name = name;
    if (isActive !== undefined) data.isActive = isActive;
    if (commissionRate !== undefined) data.commissionRate = commissionRate;
    if (balance !== undefined) data.balance = balance;
    const user = await db.user.update({ where: { id: userId }, data, select: { id: true, name: true, isActive: true, commissionRate: true, balance: true } });
    return NextResponse.json(user);
  } catch (error) {
    console.error('Admin update user error:', error);
    return NextResponse.json({ error: 'خطا در بروزرسانی کاربر' }, { status: 500 });
  }
}
