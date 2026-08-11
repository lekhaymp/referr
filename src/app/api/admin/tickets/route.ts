import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const where: any = {};
    if (status) where.status = status;
    const [tickets, total] = await Promise.all([
      db.ticket.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { name: true, phone: true } },
          _count: { select: { messages: true } },
        },
      }),
      db.ticket.count({ where }),
    ]);
    return NextResponse.json({ tickets, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Admin tickets error:', error);
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { ticketId, status } = await req.json();
    const ticket = await db.ticket.update({
      where: { id: ticketId },
      data: { status },
    });
    return NextResponse.json(ticket);
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { ticketId, message } = await req.json();
    if (!ticketId || !message) return NextResponse.json({ error: 'تیکت و پیام الزامی است' }, { status: 400 });
    const msg = await db.ticketMessage.create({
      data: { ticketId, userId: session.id, message, isAdmin: true },
    });
    await db.ticket.update({ where: { id: ticketId }, data: { updatedAt: new Date() } });
    return NextResponse.json(msg);
  } catch (error) {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}
