'use client';

import { ReactNode } from 'react';
import { useAppStore, View } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import {
  ShoppingBag, LayoutDashboard, Users, Receipt, Percent, MessageSquare,
  Ticket, Star, FileText, Settings, LogOut, Bell, Menu, X,
  Gift, MessageCircle, ThumbsUp, DollarSign
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';

interface MenuItem {
  id: View;
  label: string;
  icon: any;
}

const adminMenu: MenuItem[] = [
  { id: 'admin-dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { id: 'admin-users', label: 'کاربران', icon: Users },
  { id: 'admin-transactions', label: 'تراکنش‌ها', icon: Receipt },
  { id: 'admin-commission', label: 'تنظیم درصد', icon: Percent },
  { id: 'admin-messages', label: 'پیام گروهی', icon: MessageSquare },
  { id: 'admin-tickets', label: 'تیکت‌ها', icon: Ticket },
  { id: 'admin-reviews', label: 'نظرات', icon: Star },
  { id: 'admin-logs', label: 'لاگین‌ها', icon: FileText },
  { id: 'admin-settings', label: 'تنظیمات', icon: Settings },
];

const userMenu: MenuItem[] = [
  { id: 'user-dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { id: 'user-referral', label: 'کد معرف', icon: Gift },
  { id: 'user-transactions', label: 'تراکنش‌ها', icon: Receipt },
  { id: 'user-tickets', label: 'تیکت‌ها', icon: Ticket },
  { id: 'user-messages', label: 'پیام‌ها', icon: MessageCircle },
  { id: 'user-reviews', label: 'نظرات', icon: ThumbsUp },
  { id: 'user-withdraw', label: 'تسویه‌حساب', icon: DollarSign },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { view, setView, user, setUser, isAdmin } = useAppStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const menu = isAdmin ? adminMenu : userMenu;

  const handleLogout = async () => {
    await fetch('/api/auth/me', { method: 'DELETE' });
    setUser(null);
    setView('landing');
    toast.success('با موفقیت خارج شدید');
  };

  const loadNotifications = async () => {
    try {
      const res = await fetch('/api/user/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.count || 0);
      }
    } catch {}
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar overlay mobile */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 right-0 z-50 w-72 bg-white border-l shadow-xl lg:shadow-none transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'} flex flex-col`}>
        <div className="p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">سوپرمارکت رفاه</h2>
              <p className="text-xs text-gray-500">سیستم همکاری در فروش</p>
            </div>
            <button className="lg:hidden mr-auto" onClick={() => setSidebarOpen(false)}><X className="w-5 h-5" /></button>
          </div>
        </div>

        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-4">
            {menu.map(item => (
              <button
                key={item.id}
                onClick={() => { setView(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  view === item.id
                    ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon className={`w-5 h-5 ${view === item.id ? 'text-emerald-600' : ''}`} />
                {item.label}
              </button>
            ))}
          </nav>
        </ScrollArea>

        <div className="p-4 border-t">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-sm font-bold text-gray-600">
              {user?.name?.charAt(0) || '؟'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500" dir="ltr">{user?.phone}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50" onClick={handleLogout}>
            <LogOut className="w-4 h-4 ml-2" />خروج از حساب
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-sm border-b px-4 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="w-6 h-6 text-gray-600" /></button>
            <div className="flex-1">
              <h1 className="text-lg font-bold text-gray-900">{menu.find(m => m.id === view)?.label || 'داشبورد'}</h1>
            </div>
            <div className="flex items-center gap-2">
              {!isAdmin && (
                <div className="relative">
                  <Button variant="ghost" size="icon" onClick={() => { loadNotifications(); setNotifOpen(!notifOpen); }}>
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -left-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '۹+' : toPersianNum(unreadCount)}
                      </span>
                    )}
                  </Button>
                  {notifOpen && (
                    <div className="absolute left-0 top-12 w-80 bg-white rounded-xl shadow-xl border z-50 max-h-96 overflow-y-auto">
                      <div className="p-3 border-b font-medium text-sm">اعلان‌ها</div>
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-sm text-gray-500">اعلان جدیدی ندارید</div>
                      ) : (
                        notifications.map((n: any) => (
                          <div key={n.id} className={`p-3 border-b last:border-0 text-sm ${n.isRead ? 'text-gray-500' : 'bg-emerald-50/50'}`}>
                            <div className="font-medium text-gray-900">{n.title}</div>
                            <div className="text-gray-500 mt-1 text-xs">{n.content}</div>
                            <div className="text-gray-400 text-xs mt-1">{formatDate(n.createdAt)}</div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
              <Badge variant={isAdmin ? 'default' : 'secondary'} className={isAdmin ? 'bg-emerald-600' : ''}>
                {isAdmin ? 'مدیر' : 'همکار'}
              </Badge>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function toPersianNum(n: number): string {
  return n.toString().replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[parseInt(d)]);
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('fa-IR');
}