import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

// Merkliste nur auf dem Gerät, kein Konto
const KEY = 'merkliste-v1';
type Ctx = { ids: string[]; has: (id: string) => boolean; toggle: (id: string) => void };
const FavCtx = createContext<Ctx | null>(null);

export function FavProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((s) => s && setIds(JSON.parse(s))).catch(() => {});
  }, []);
  const toggle = useCallback((id: string) => {
    Haptics.selectionAsync().catch(() => {});
    setIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  return <FavCtx.Provider value={{ ids, has, toggle }}>{children}</FavCtx.Provider>;
}

export function useFavs() {
  const c = useContext(FavCtx);
  if (!c) throw new Error('FavProvider fehlt');
  return c;
}
