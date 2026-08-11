import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const onlineUsers = await db.user.findMany({
      where: { isOnline: true },
      select: { id: true, name: true, phone: true, referralCode: true, lastSeen: true },
    });
    return NextResponse.json({ count: onlineUsers.length, users: onlineUsers });
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}
