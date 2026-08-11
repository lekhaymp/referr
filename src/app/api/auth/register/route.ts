import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSession, generateReferralCode, hashPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { name, phone, password, referralCode } = await req.json();
    if (!name || !phone || !password) {
      return NextResponse.json({ error: 'نام، شماره تلفن و رمز عبور الزامی است' }, { status: 400 });
    }
    const existingUser = await db.user.findUnique({ where: { phone } });
    if (existingUser) {
      return NextResponse.json({ error: 'این شماره تلفن قبلا ثبت شده است' }, { status: 400 });
    }
    let referredBy: string | null = null;
    if (referralCode) {
      const referrer = await db.user.findUnique({ where: { referralCode } });
      if (!referrer) {
        return NextResponse.json({ error: 'کد معرف معتبر نیست' }, { status: 400 });
      }
      referredBy = referrer.id;
    }
    const hashedPassword = hashPassword(password);
    const code = generateReferralCode();
    const user = await db.user.create({
      data: { name, phone, password: hashedPassword, referralCode: code, referredBy },
    });
    await createSession({ id: user.id, name: user.name, phone: user.phone, role: user.role });
    return NextResponse.json({
      id: user.id, name: user.name, phone: user.phone, role: user.role, referralCode: user.referralCode,
    });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'خطا در ثبت‌نام' }, { status: 500 });
  }
}
