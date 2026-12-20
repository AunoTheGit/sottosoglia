// Stato dell'app condiviso tra le schermate, salvato sul telefono.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { checkOffers } from './check';
import { findMatches, todayISO } from './match';
import { EMPTY, loadData, saveData, type AppData } from './storage';
import type { Match } from './types';

type Ctx = {
  data: AppData;
  ready: boolean;
  matches: Match[];
  checking: boolean;
  lastError?: string;
  update: (fn: (d: AppData) => AppData) => void;
  refresh: () => Promise<void>;
};

const AppCtx = createContext<Ctx | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(false);
  const [lastError, setLastError] = useState<string>();

  useEffect(() => {
    loadData().then((d) => {
      setData(d);
      setReady(true);
    });
  }, []);

  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData((prev) => {
      const next = fn(prev);
      saveData(next).catch(() => {});
      return next;
    });
  }, []);

  const refresh = useCallback(async () => {
    setChecking(true);
    try {
      const r = await checkOffers(true);
      // tieni le modifiche fatte nel frattempo dall'utente: dal controllo prendi solo file offerte e notifiche
      update((prev) => ({ ...prev, feed: r.data.feed, lastCheck: r.data.lastCheck, notified: r.data.notified }));
      setLastError(r.error);
    } finally {
      setChecking(false);
    }
  }, [update]);

  // controlla all'apertura
  useEffect(() => {
    if (ready && data.feedUrl) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const matches = useMemo(
    () => findMatches(data.products, data.favoriteStores, data.feed?.offers ?? [], todayISO()),
    [data.products, data.favoriteStores, data.feed],
  );

  const value = useMemo(() => ({ data, ready, matches, checking, lastError, update, refresh }), [data, ready, matches, checking, lastError, update, refresh]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp fuori da AppStateProvider');
  return c;
}
