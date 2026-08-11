'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ShoppingBag, ArrowLeft, UserPlus, LogIn, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function LoginPage() {
  const { setView, setUser, setView: navigate } = useAppStore();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone || !password) { toast.error('شماره تلفن و رمز عبور را وارد کنید'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error); return; }
      setUser(data);
      toast.success('خوش آمدید ' + data.name);
      navigate(data.role === 'ADMIN' ? 'admin-dashboard' : 'user-dashboard');
    } catch { toast.error('خطا در اتصال'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-black text-gray-900">سوپرمارکت رفاه</h1>
          <p className="text-gray-500 mt-1">ورود به پنل همکاری در فروش</p>
        </div>
        <Card className="border-0 shadow-xl">
          <CardHeader className="text-right pb-2">
            <CardTitle className="text-xl">ورود به حساب</CardTitle>
            <CardDescription>شماره تلفن و رمز عبور خود را وارد کنید</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>شماره تلفن</Label>
              <Input placeholder="۰۹۱۲۳۴۵۶۷۸۹" value={phone} onChange={e => setPhone(e.target.value)} dir="ltr" className="text-right" />
            </div>
            <div className="space-y-2">
              <Label>رمز عبور</Label>
              <Input type="password" placeholder="رمز عبور" value={password} onChange={e => setPassword(e.target.value)} dir="ltr" onKeyDown={e => e.key === 'Enter' && handleLogin()} />
            </div>
            <Button className="w-full bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700" onClick={handleLogin} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><LogIn className="w-4 h-4 ml-2" />ورود</>}
            </Button>
            <p className="text-center text-sm text-gray-500">
              حساب ندارید؟{' '}
              <button className="text-emerald-600 font-medium" onClick={() => setView('register')}>ثبت‌نام کنید</button>
            </p>
          </CardContent>
        </Card>
        <button className="mt-4 text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mx-auto" onClick={() => setView('landing')}>
          <ArrowLeft className="w-3 h-3" />بازگشت به صفحه اصلی
        </button>
      </motion.div>
    </div>
  );
}

export function RegisterPage() {
  const { setView, setUser } = useAppStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name) { toast.error('نام و نام خانوادگی الزامی است'); return; }
    if (!phone) { toast.error('شماره تلفن الزامی است'); return; }
    if (!password) { toast.error('رمز عبور الزامی است'); return; }
    if (password.length < 6) { toast.error('رمز عبور باید حداقل ۶ کاراکتر باشد'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, password, referralCode: referralCode || undefined }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error); return; }
      setUser(data);
      toast.success('ثبت‌نام با موفقیت انجام شد!');
      setView('user-dashboard');
    } catch { toast.error('خطا در اتصال'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-black text-gray-900">ثبت‌نام همکار</h1>
          <p className="text-gray-500 mt-1">به سیستم همکاری در فروش بپیوندید</p>
        </div>
        <Card className="border-0 shadow-xl">
          <CardHeader className="text-right pb-2">
            <CardTitle className="text-xl">ایجاد حساب کاربری</CardTitle>
            <CardDescription>اطلاعات خود را وارد کنید</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>نام و نام خانوادگی</Label>
              <Input placeholder="علی محمدی" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>شماره تلفن</Label>
              <Input placeholder="۰۹۱۲۳۴۵۶۷۸۹" value={phone} onChange={e => setPhone(e.target.value)} dir="ltr" className="text-right" />
            </div>
            <div className="space-y-2">
              <Label>رمز عبور</Label>
              <Input type="password" placeholder="حداقل ۶ کاراکتر" value={password} onChange={e => setPassword(e.target.value)} dir="ltr" />
            </div>
            <div className="space-y-2">
              <Label>کد معرف (اختیاری)</Label>
              <Input placeholder="اگر کسی شما را معرفی کرده وارد کنید" value={referralCode} onChange={e => setReferralCode(e.target.value)} dir="ltr" className="text-right" />
            </div>
            <Button className="w-full bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700" onClick={handleRegister} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><UserPlus className="w-4 h-4 ml-2" />ثبت‌نام</>}
            </Button>
            <p className="text-center text-sm text-gray-500">
              قبلا ثبت‌نام کرده‌اید؟{' '}
              <button className="text-emerald-600 font-medium" onClick={() => setView('login')}>وارد شوید</button>
            </p>
          </CardContent>
        </Card>
        <button className="mt-4 text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mx-auto" onClick={() => setView('landing')}>
          <ArrowLeft className="w-3 h-3" />بازگشت به صفحه اصلی
        </button>
      </motion.div>
    </div>
  );
}