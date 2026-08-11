import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { searchParams } = new URL(req.url);
    const ticketId = searchParams.get('ticketId');
    if (!ticketId) return NextResponse.json({ error: 'ticketId required' }, { status: 400 });
    const ticket = await db.ticket.findFirst({ where: { id: ticketId, userId: session.id } });
    if (!ticket) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const messages = await db.ticketMessage.findMany({
      where: { ticketId },
      orderBy: { createdAt: 'asc' },
      include: { user: { select: { name: true } } },
    });
    return NextResponse.json(messages);
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { ticketId, message } = await req.json();
    if (!ticketId || !message) return NextResponse.json({ error: 'اطلاعات ناقص' }, { status: 400 });
    const ticket = await db.ticket.findFirst({ where: { id: ticketId, userId: session.id } });
    if (!ticket) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const msg = await db.ticketMessage.create({
      data: { ticketId, userId: session.id, message, isAdmin: false },
    });
    await db.ticket.update({ where: { id: ticketId }, data: { updatedAt: new Date() } });
    return NextResponse.json(msg);
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}