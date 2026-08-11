import { NextResponse } from 'next/server';
import { getSession, destroySession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const user = await db.user.findUnique({
      where: { id: session.id },
      select: { id: true, name: true, phone: true, role: true, referralCode: true, balance: true, totalEarnings: true, isActive: true, isOnline: true, createdAt: true },
    });
    if (!user) {
      await destroySession();
      return NextResponse.json({ error: 'User not found' }, { status: 401 });
    }
    return NextResponse.json(user);
  } catch (error) {
    console.error('Me error:', error);
    return NextResponse.json({ error: 'خطا در دریافت اطلاعات' }, { status: 500 });
  }
}

export async function DELETE() {
  await destroySession();
  return NextResponse.json({ success: true });
}
