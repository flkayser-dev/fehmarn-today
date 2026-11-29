import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

// Dieselben Daten wie die Website: site/build.py schreibt site/app-data.json, GitHub Pages veröffentlicht sie.
export const DATA_URL = 'https://fehmarntoday.de/app-data.json';
export const SITE = 'https://fehmarntoday.de/';

export type Event = {
  id: string; date: string; time: string | null; title: string; town: string; fehmarn: boolean; free: boolean;
  url: string; source: string; cat: string; img: string; alt: string;
};
export type Place = {
  id: string; kind: string; name: string; cat: string; group: string; town: string; address: string; text: string;
  url: string | null; hours: string | null; oh: string | null; price: string | null; season: string | null;
  lat: number | null; lon: number | null; img: string | null; credit: string | null; kids: boolean; map: boolean;
};
export type Beach = { id: string; name: string; side: string; text: string; tags: string[]; lat: number; lon: number; img: string | null; gallery: string[] };
type Raw = { generated: string; base: string; events: (Omit<Event, 'id'> & { id?: string })[]; places: Place[]; beaches: Beach[] };
export type Data = { generated: string; events: Event[]; places: Place[]; beaches: Beach[] };

const bundled: Raw = require('../../assets/data/app-data.json');
const CACHE = 'app-data-v1';

function valid(x: any): x is Raw {
  return !!x && typeof x.generated === 'string' && Array.isArray(x.events) && Array.isArray(x.places) && Array.isArray(x.beaches);
}
function slug(s: string) {
  return s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').slice(0, 40);
}
function prepare(raw: Raw): Data {
  const seen = new Map<string, number>();
  const events = raw.events.map((e) => {
    if (e.id) return { ...e, id: e.id };
    let id = `${e.date}-${slug(e.title)}`;
    const n = seen.get(id) ?? 0;
    seen.set(id, n + 1);
    if (n) id += `-${n}`;
    return { ...e, id };
  });
  return { generated: raw.generated, events, places: raw.places, beaches: raw.beaches };
}

export function img(path: string | null | undefined) {
  if (!path) return undefined;
  return path.startsWith('http') ? path : SITE + path;
}

// Datum in Berlin, nicht in UTC. Tage per Kalender addieren, nicht per 24 h (sonst Fehler bei der Zeitumstellung)
export function todayIso(offset = 0) {
  const [y, m, d] = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date()).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + offset)).toISOString().slice(0, 10);
}
export const WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
export const MO = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export function parseIso(s: string) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function longDate(s: string) {
  const d = parseIso(s);
  return `${WD[d.getDay()]}, ${d.getDate()}. ${MO[d.getMonth()]}`;
}
export function timeLabel(t: string | null) {
  return t ? `${t} Uhr` : 'ganztags';
}

type Ctx = { data: Data; refreshing: boolean; refresh: () => Promise<void>; offline: boolean; today: string };
const DataCtx = createContext<Ctx | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Raw>(bundled);
  const [refreshing, setRefreshing] = useState(false);
  const [offline, setOffline] = useState(false);
  const [today, setToday] = useState(todayIso());

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const r = await fetch(DATA_URL, { cache: 'no-store' });
      if (!r.ok) throw new Error(String(r.status));
      const fresh = await r.json();
      if (!valid(fresh)) throw new Error('format');
      setRaw(fresh);
      setOffline(false);
      AsyncStorage.setItem(CACHE, JSON.stringify(fresh)).catch(() => {});
    } catch {
      setOffline(true);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(CACHE)
      .then((s) => {
        if (s) {
          const c = JSON.parse(s);
          if (valid(c) && c.generated >= bundled.generated) setRaw(c);
        }
      })
      .catch(() => {})
      .finally(refresh);
  }, [refresh]);

  // Aus dem Hintergrund zurück: neuer Tag und frische Daten
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') {
        setToday(todayIso());
        refresh();
      }
    });
    return () => sub.remove();
  }, [refresh]);

  const data = useMemo(() => {
    const d = prepare(raw);
    return { ...d, events: d.events.filter((e) => e.date >= today) };
  }, [raw, today]);

  return <DataCtx.Provider value={{ data, refreshing, refresh, offline, today }}>{children}</DataCtx.Provider>;
}

export function useData() {
  const c = useContext(DataCtx);
  if (!c) throw new Error('DataProvider fehlt');
  return c;
}
