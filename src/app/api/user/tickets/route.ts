import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const tickets = await db.ticket.findMany({
      where: { userId: session.id },
      orderBy: { updatedAt: 'desc' },
      include: { _count: { select: { messages: true } } },
    });
    return NextResponse.json(tickets);
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { subject, message, priority } = await req.json();
    if (!subject || !message) return NextResponse.json({ error: 'موضوع و پیام الزامی است' }, { status: 400 });
    const ticket = await db.ticket.create({
      data: { userId: session.id, subject, priority: priority || 'NORMAL' },
    });
    await db.ticketMessage.create({
      data: { ticketId: ticket.id, userId: session.id, message, isAdmin: false },
    });
    return NextResponse.json(ticket);
  } catch (error) {
    return NextResponse.json({ error: 'خطا در ایجاد تیکت' }, { status: 500 });
  }
}