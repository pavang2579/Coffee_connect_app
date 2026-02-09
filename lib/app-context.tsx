import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, ReactNode } from 'react';
import * as storage from './storage';
import { AuthData, Profile, CoffeeOrder, Match, ChatMessage } from './storage';

interface AppContextValue {
  auth: AuthData | null;
  profile: Profile | null;
  orders: CoffeeOrder[];
  matches: Match[];
  isLoading: boolean;
  saveAuth: (auth: AuthData) => Promise<void>;
  saveProfile: (profile: Profile) => Promise<void>;
  placeOrder: (order: CoffeeOrder) => Promise<void>;
  findMatch: (orderId: string, shopId?: string) => Promise<Match>;
  sendMessage: (matchId: string, text: string) => Promise<void>;
  refreshData: () => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthData | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<CoffeeOrder[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(async () => {
    const [a, p, o, m] = await Promise.all([
      storage.getAuth(),
      storage.getProfile(),
      storage.getOrders(),
      storage.getMatches(),
    ]);
    setAuth(a);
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

  const handleSaveAuth = useCallback(async (a: AuthData) => {
    await storage.saveAuth(a);
    setAuth(a);
  }, []);

  const handleSaveProfile = useCallback(async (p: Profile) => {
    await storage.saveProfile(p);
    setProfile(p);
  }, []);

  const placeOrder = useCallback(async (order: CoffeeOrder) => {
    await storage.saveOrder(order);
    setOrders(prev => [order, ...prev]);
  }, []);

  const findMatch = useCallback(async (orderId: string, shopId?: string) => {
    const userInterests = profile?.interests || [];
    const match = await storage.createMatch(orderId, userInterests, shopId);
    setMatches(prev => [match, ...prev]);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'matched' as const, matchId: match.id } : o));
    return match;
  }, [profile]);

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

  const logout = useCallback(async () => {
    await storage.clearAllData();
    setAuth(null);
    setProfile(null);
    setOrders([]);
    setMatches([]);
  }, []);

  const value = useMemo(() => ({
    auth,
    profile,
    orders,
    matches,
    isLoading,
    saveAuth: handleSaveAuth,
    saveProfile: handleSaveProfile,
    placeOrder,
    findMatch,
    sendMessage,
    refreshData,
    logout,
  }), [auth, profile, orders, matches, isLoading, handleSaveAuth, handleSaveProfile, placeOrder, findMatch, sendMessage, refreshData, logout]);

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
