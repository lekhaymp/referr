'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Toaster } from 'sonner';
import LandingPage from '@/components/dashboard/LandingPage';
import { LoginPage, RegisterPage } from '@/components/dashboard/AuthPages';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { AdminDashboardView } from '@/components/dashboard/AdminDashboard';
import { AdminUsersView, AdminTransactionsView, AdminCommissionView, AdminMessagesView, AdminTicketsView, AdminTicketDetailView, AdminReviewsView, AdminLogsView, AdminSettingsView } from '@/components/dashboard/AdminViews';
import { UserDashboardView, UserReferralView, UserTransactionsView, UserTicketsView, UserTicketDetailView, UserMessagesView, UserReviewsView, UserWithdrawView } from '@/components/dashboard/UserViews';

export default function Page() {
  const { view, user, setUser, setView } = useAppStore();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          setView(data.role === 'ADMIN' ? 'admin-dashboard' : 'user-dashboard');
        } else {
          // Session invalid or expired - redirect to landing
          setUser(null);
          setView('landing');
        }
      } catch {
        setView('landing');
      }
      setChecking(false);
    })();
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          </div>
          <p className="text-gray-500">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  // Auth pages
  if (view === 'landing') return <><LandingPage /><Toaster position="top-center" />;</>;
  if (view === 'login') return <><LoginPage /><Toaster position="top-center" />;</>;
  if (view === 'register') return <><RegisterPage /><Toaster position="top-center" />;</>;

  // Dashboard pages (require auth)
  if (!user) { setView('landing'); return null; }

  const renderView = () => {
    switch (view) {
      // Admin
      case 'admin-dashboard': return <AdminDashboardView />;
      case 'admin-users': return <AdminUsersView />;
      case 'admin-transactions': return <AdminTransactionsView />;
      case 'admin-commission': return <AdminCommissionView />;
      case 'admin-messages': return <AdminMessagesView />;
      case 'admin-tickets': return <AdminTicketsView />;
      case 'admin-ticket-detail': return <AdminTicketDetailView />;
      case 'admin-reviews': return <AdminReviewsView />;
      case 'admin-logs': return <AdminLogsView />;
      case 'admin-settings': return <AdminSettingsView />;
      // User
      case 'user-dashboard': return <UserDashboardView />;
      case 'user-referral': return <UserReferralView />;
      case 'user-transactions': return <UserTransactionsView />;
      case 'user-tickets': return <UserTicketsView />;
      case 'user-ticket-detail': return <UserTicketDetailView />;
      case 'user-messages': return <UserMessagesView />;
      case 'user-reviews': return <UserReviewsView />;
      case 'user-withdraw': return <UserWithdrawView />;
      default: return null;
    }
  };

  return (
    <>
      <DashboardLayout>{renderView()}</DashboardLayout>
      <Toaster position="top-center" />
    </>
  );
}