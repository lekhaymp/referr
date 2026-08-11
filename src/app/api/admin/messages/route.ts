import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { title, content, targetAll, targetIds } = await req.json();
    if (!content) return NextResponse.json({ error: 'محتوای پیام الزامی است' }, { status: 400 });
    const message = await db.groupMessage.create({
      data: { senderId: session.id, title: title || null, content, targetAll: targetAll !== false, targetIds: targetIds || null },
    });
    // Create notifications for target users
    const users = targetAll
      ? await db.user.findMany({ where: { role: 'USER', isActive: true }, select: { id: true } })
      : await db.user.findMany({ where: { id: { in: (targetIds || '').split(',') } }, select: { id: true } });
    await db.notification.createMany({
      data: users.map(u => ({ userId: u.id, title: title || 'پیام جدید', content })),
    });
    return NextResponse.json({ success: true, message: 'پیام ارسال شد', recipientsCount: users.length });
  } catch (error) {
    console.error('Group message error:', error);
    return NextResponse.json({ error: 'خطا در ارسال پیام' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const messages = await db.groupMessage.findMany({
      orderBy: { createdAt: 'desc' },
      include: { sender: { select: { name: true } } },
      take: 50,
    });
    return NextResponse.json(messages);
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}