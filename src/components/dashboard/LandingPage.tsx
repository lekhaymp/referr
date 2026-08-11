'use client';

import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  ShoppingBag, Users, Gift, TrendingUp, Shield, Headphones, 
  Star, ArrowLeft, Zap, BarChart3 
} from 'lucide-react';

export default function LandingPage() {
  const { setView } = useAppStore();

  const features = [
    { icon: Gift, title: 'کد معرف اختصاصی', desc: 'هر کاربر یک کد رفرال منحصر به فرد دریافت می‌کند' },
    { icon: TrendingUp, title: 'درصد از فروش', desc: 'کمیسیون از هر خرید مشتریان معرفی‌شده' },
    { icon: BarChart3, title: 'داشبورد حرفه‌ای', desc: 'مشاهده آمار دقیق فروش و درآمد' },
    { icon: Shield, title: 'پرداخت امن', desc: 'تسویه‌حساب مطمئن و سریع' },
    { icon: Headphones, title: 'پشتیبانی', desc: 'سیستم تیکت و پشتیبانی ۲۴ ساعته' },
    { icon: Zap, title: 'گزارش آنی', desc: 'مشاهده لحظه‌ای تراکنش‌ها و کمیسیون' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">سوپرمارکت رفاه</h1>
              <p className="text-xs text-gray-500">سیستم همکاری در فروش</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setView('login')}>ورود</Button>
            <Button className="bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700" onClick={() => setView('register')}>
              ثبت‌نام رایگان
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm mb-6">
            <Star className="w-4 h-4" />
            سیستم همکاری در فروش حرفه‌ای
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-gray-900 leading-tight mb-6">
            با معرفی مشتری
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-emerald-600 to-teal-600">درآمد کسب کنید</span>
          </h2>
          <p className="text-lg md:text-xl text-gray-600 mb-10 leading-relaxed">
            با ثبت‌نام در سیستم همکاری در فروش سوپرمارکت رفاه، از هر خرید مشتریانی که معرفی می‌کنید درصدی به عنوان کمیسیون دریافت کنید.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-lg px-8 py-6" onClick={() => setView('register')}>
              <ArrowLeft className="w-5 h-5 ml-2" />
              شروع همکاری
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6" onClick={() => setView('login')}>
              ورود به پنل
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow bg-white h-full">
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <f.icon className="w-7 h-7 text-emerald-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gradient-to-l from-emerald-600 to-teal-600 py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            {[ 
              { num: '۱,۲۵۰+', label: 'همکار فعال' },
              { num: '۵۰,۰۰۰+', label: 'تراکنش موفق' },
              { num: '۹۸٪', label: 'رضایت کاربران' },
              { num: '۲۴/۷', label: 'پشتیبانی' },
            ].map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}>
                <div className="text-3xl md:text-4xl font-black mb-2">{s.num}</div>
                <div className="text-emerald-100">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="container mx-auto px-4 text-center text-sm">
          <p>تمامی حقوق محفوظ است &copy; سوپرمارکت رفاه - سیستم همکاری در فروش</p>
        </div>
      </footer>
    </div>
  );
}