import { create } from 'zustand';

export type View = 
  | 'landing' | 'login' | 'register'
  | 'admin-dashboard' | 'admin-users' | 'admin-transactions' | 'admin-commission' 
  | 'admin-messages' | 'admin-tickets' | 'admin-reviews' | 'admin-logs' | 'admin-settings' | 'admin-ticket-detail'
  | 'user-dashboard' | 'user-referral' | 'user-transactions' | 'user-tickets' | 'user-ticket-detail'
  | 'user-messages' | 'user-reviews' | 'user-withdraw';

interface AppState {
  view: View;
  setView: (v: View) => void;
  user: any | null;
  setUser: (u: any | null) => void;
  isAdmin: boolean;
  selectedTicketId: string | null;
  setSelectedTicketId: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  view: 'landing',
  setView: (view) => set({ view }),
  user: null,
  setUser: (user) => set({ user, isAdmin: user?.role === 'ADMIN' }),
  isAdmin: false,
  selectedTicketId: null,
  setSelectedTicketId: (id) => set({ selectedTicketId: id }),
}));
