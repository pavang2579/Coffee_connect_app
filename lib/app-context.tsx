import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, ReactNode } from 'react';
import * as storage from './storage';
import { Profile, CoffeeOrder, Match, ChatMessage } from './storage';

interface AppContextValue {
  profile: Profile | null;
  orders: CoffeeOrder[];
  matches: Match[];
  isLoading: boolean;
  saveProfile: (profile: Profile) => Promise<void>;
  placeOrder: (order: CoffeeOrder) => Promise<void>;
  findMatch: (orderId: string) => Promise<Match>;
  sendMessage: (matchId: string, text: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<CoffeeOrder[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(async () => {
    const [p, o, m] = await Promise.all([
      storage.getProfile(),
      storage.getOrders(),
      storage.getMatches(),
    ]);
    setProfile(p);
    setOrders(o);
    setMatches(m);
  }, []);

  useEffect(() => {
    (async () => {
      await refreshData();
      setIsLoading(false);
    })();
  }, [refreshData]);

  const handleSaveProfile = useCallback(async (p: Profile) => {
    await storage.saveProfile(p);
    setProfile(p);
  }, []);

  const placeOrder = useCallback(async (order: CoffeeOrder) => {
    await storage.saveOrder(order);
    setOrders(prev => [order, ...prev]);
  }, []);

  const findMatch = useCallback(async (orderId: string) => {
    const match = await storage.createMatch(orderId);
    setMatches(prev => [match, ...prev]);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'matched' as const, matchId: match.id } : o));
    return match;
  }, []);

  const sendMessage = useCallback(async (matchId: string, text: string) => {
    const msg = await storage.addMessage(matchId, text, 'me');
    setMatches(prev => prev.map(m =>
      m.id === matchId
        ? { ...m, chatMessages: [...m.chatMessages, msg] }
        : m
    ));

    setTimeout(async () => {
      const replyText = await storage.getAutoReply();
      const reply = await storage.addMessage(matchId, replyText, 'them');
      setMatches(prev => prev.map(m =>
        m.id === matchId
          ? { ...m, chatMessages: [...m.chatMessages, reply] }
          : m
      ));
    }, 1500 + Math.random() * 2000);
  }, []);

  const value = useMemo(() => ({
    profile,
    orders,
    matches,
    isLoading,
    saveProfile: handleSaveProfile,
    placeOrder,
    findMatch,
    sendMessage,
    refreshData,
  }), [profile, orders, matches, isLoading, handleSaveProfile, placeOrder, findMatch, sendMessage, refreshData]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
