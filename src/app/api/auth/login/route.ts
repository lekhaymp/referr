import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSession, comparePassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { phone, password } = await req.json();
    if (!phone || !password) {
      return NextResponse.json({ error: 'شماره تلفن و رمز عبور الزامی است' }, { status: 400 });
    }
    const user = await db.user.findUnique({ where: { phone } });
    if (!user) {
      return NextResponse.json({ error: 'کاربری با این شماره تلفن یافت نشد' }, { status: 401 });
    }
    if (!user.isActive) {
      return NextResponse.json({ error: 'حساب شما غیرفعال شده است' }, { status: 403 });
    }
    if (!comparePassword(password, user.password)) {
      return NextResponse.json({ error: 'رمز عبور اشتباه است' }, { status: 401 });
    }
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';
    await db.loginLog.create({ data: { userId: user.id, ip, userAgent } });
    await db.user.update({ where: { id: user.id }, data: { isOnline: true, lastSeen: new Date() } });
    await createSession({ id: user.id, name: user.name, phone: user.phone, role: user.role });
    return NextResponse.json({
      id: user.id, name: user.name, phone: user.phone, role: user.role, referralCode: user.referralCode,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'خطا در ورود' }, { status: 500 });
  }
}
