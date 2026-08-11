import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { amount } = await req.json();
    if (!amount || amount <= 0) return NextResponse.json({ error: 'مبلغ نامعتبر است' }, { status: 400 });
    const user = await db.user.findUnique({ where: { id: session.id } });
    if (!user || user.balance < amount) return NextResponse.json({ error: 'موجودی کافی نیست' }, { status: 400 });
    await db.$transaction([
      db.user.update({ where: { id: session.id }, data: { balance: { decrement: amount } } }),
      db.transaction.create({
        data: { userId: session.id, type: 'WITHDRAWAL', amount, description: 'درخواست تسویه‌حساب', status: 'PENDING' },
      }),
    ]);
    return NextResponse.json({ success: true, message: 'درخواست تسویه ثبت شد' });
  } catch (error) {
    console.error('Withdraw error:', error);
    return NextResponse.json({ error: 'خطا در ثبت درخواست' }, { status: 500 });
  }
}
