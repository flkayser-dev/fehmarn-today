import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, SectionList, Text, View } from 'react-native';
import { longDate, parseIso, todayIso, useData, WD } from './data';
import { C, F } from './theme';
import { BeachCard, Chip, ChipRow, Empty, EventRow, PlaceCard, s } from './ui';

// Die Bereiche der App, in derselben Reihenfolge wie die Navigation auf fehmarntoday.de
export const GENRES = [
  { key: 'events', label: 'Events' },
  { key: 'aktiv', label: 'Aktivitäten' },
  { key: 'night', label: 'Nightlife' },
  { key: 'well', label: 'Wellness' },
  { key: 'strand', label: 'Strände' },
  { key: 'regen', label: 'Bei Regen' },
  { key: 'orte', label: 'Orte' },
] as const;
export type Genre = (typeof GENRES)[number]['key'];

function Intro({ title, sub }: { title: string; sub: string }) {
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 18 }}>
      <Text style={s.h1}>{title}</Text>
      <Text style={s.sub}>{sub}</Text>
    </View>
  );
}

// ---------- Events ----------
type Day = { key: string; label: string; from: string; to: string };
const CATS = ['Märkte', 'Musik & Bühne', 'Kinder & Familie', 'Draußen & Führungen', 'Kurse & Workshops', 'Sonstiges'];

function days(): Day[] {
  const out: Day[] = [];
  for (let i = 0; i < 8; i++) {
    const iso = todayIso(i);
    const label = ['Heute', 'Morgen', 'Übermorgen'][i] ?? `${WD[parseIso(iso).getDay()].slice(0, 2)}. ${parseIso(iso).getDate()}.`;
    out.push({ key: iso, label, from: iso, to: iso });
  }
  const dow = parseIso(todayIso()).getDay();
  const toSat = (6 - dow + 7) % 7;
  const sat = todayIso(dow === 0 ? 0 : toSat); // sonntags: nur noch heute
  const sun = todayIso(dow === 0 ? 0 : toSat + 1);
  out.splice(3, 0, { key: 'we', label: 'Wochenende', from: sat, to: sun });
  out.push({ key: '7', label: '7 Tage', from: todayIso(), to: todayIso(6) });
  out.push({ key: 'all', label: 'Alle', from: '0000', to: '9999' });
  return out;
}

export function EventsView({ town, setTown }: { town: string | null; setTown: (t: string | null) => void }) {
  const { data, refreshing, refresh, offline, today } = useData();
  const DAYS = useMemo(days, [today]);
  const [dayKey, setDayKey] = useState(DAYS[0].key);
  const day = DAYS.find((d) => d.key === dayKey) ?? DAYS[0];
  const [where, setWhere] = useState<'alle' | 'fehmarn' | 'rund'>('alle');
  const [cat, setCat] = useState<string | null>(null);

  // Ort gewählt: über alle Tage zeigen, sonst wäre die Liste oft leer
  const range = town ? { from: '0000', to: '9999' } : day;
  const list = useMemo(
    () =>
      data.events
        .filter((e) => e.date >= range.from && e.date <= range.to)
        .filter((e) => (where === 'alle' ? true : where === 'fehmarn' ? e.fehmarn : !e.fehmarn))
        .filter((e) => !cat || e.cat === cat)
        .filter((e) => !town || e.town === town),
    [data, range.from, range.to, where, cat, town],
  );
  const sections = useMemo(() => {
    const by = new Map<string, typeof list>();
    for (const e of list) by.set(e.date, [...(by.get(e.date) ?? []), e]);
    return [...by].map(([date, items]) => ({ title: date, data: items }));
  }, [list]);
  const count = (d: Day) => data.events.filter((e) => e.date >= d.from && e.date <= d.to).length;
  const single = !town && day.from === day.to;
  const n = `${list.length} ${list.length === 1 ? 'Event' : 'Events'}`;
  const title = town
    ? `Events in ${town}`
    : day.key === 'we'
      ? 'Events am Wochenende' // sonntags ist das nur ein Tag, die Überschrift bleibt trotzdem
      : day.key === '7'
        ? 'Events in 7 Tagen'
        : day.key === 'all'
          ? 'Events'
          : ['Heute', 'Morgen', 'Übermorgen'].includes(day.label)
            ? `Events ${day.label.toLowerCase()}`
            : `Events am ${WD[parseIso(day.from).getDay()]}`;
  const sub = town ? `Alle kommenden Termine  ·  ${n}` : single ? `${longDate(day.from)}  ·  ${n}` : day.key === 'all' ? `Alle kommenden Termine  ·  ${n}` : `${longDate(day.from)} bis ${longDate(day.to)}  ·  ${n}`;

  return (
    <SectionList
      sections={sections}
      keyExtractor={(e) => e.id}
      stickySectionHeadersEnabled={!single}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.red} />}
      ListHeaderComponent={
        <View style={{ paddingBottom: 12 }}>
          <Intro title={title} sub={sub} />
          <View style={{ marginTop: 16, gap: 10 }}>
            {town ? (
              <ChipRow>
                <Chip label={`${town}  ✕`} active onPress={() => setTown(null)} />
              </ChipRow>
            ) : (
              <ChipRow>
                {DAYS.map((d) => (
                  <Chip key={d.key} label={d.label} n={count(d)} active={d.key === day.key} onPress={() => setDayKey(d.key)} />
                ))}
              </ChipRow>
            )}
            <ChipRow>
              <Chip label="Überall" active={where === 'alle'} onPress={() => setWhere('alle')} />
              <Chip label="Auf Fehmarn" active={where === 'fehmarn'} onPress={() => setWhere('fehmarn')} />
              <Chip label="Rund um Fehmarn" active={where === 'rund'} onPress={() => setWhere('rund')} />
            </ChipRow>
            <ChipRow>
              {CATS.map((c) => (
                <Chip key={c} label={c} active={cat === c} onPress={() => setCat(cat === c ? null : c)} />
              ))}
            </ChipRow>
          </View>
          {offline && data.generated.slice(0, 10) < todayIso(-1) ? (
            <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.muted, paddingHorizontal: 16, marginTop: 10 }}>Offline: Du siehst den zuletzt geladenen Stand.</Text>
          ) : null}
        </View>
      }
      renderSectionHeader={({ section }) =>
        single ? null : (
          <View style={{ backgroundColor: C.ink, paddingHorizontal: 16, paddingVertical: 8 }}>
            <Text style={{ fontFamily: F.display, fontSize: 18, color: C.onField, textTransform: 'uppercase' }}>{longDate(section.title)}</Text>
          </View>
        )
      }
      renderItem={({ item }) => <EventRow e={item} />}
      ListEmptyComponent={
        <Empty
          title="Hier ist gerade nichts eingetragen"
          text={cat || where !== 'alle' ? 'Probier einen anderen Filter oder einen anderen Tag.' : 'Schau morgen wieder rein, die Events werden jeden Tag aktualisiert.'}
        />
      }
      contentContainerStyle={{ paddingBottom: 24 }}
    />
  );
}

// ---------- Orte-Listen (Aktivitäten, Nightlife, Wellness, Bei Regen) ----------
const AKTIV_GROUPS = ['Wasser', 'Natur & Ausflüge', 'Sport & Freizeit'];
const PLACE_INTRO: Record<string, { title: string; sub: string }> = {
  aktiv: { title: 'Aktivitäten', sub: 'Die gehen immer: Wasser, Natur und Sport' },
  night: { title: 'Nightlife', sub: 'Bars, Kneipen, Strandbars und Livemusik' },
  well: { title: 'Wellness', sub: 'Sauna, Spa, Massage und Bad' },
  regen: { title: 'Bei Regen', sub: 'Drinnen etwas erleben, auf Fehmarn und in Ostholstein' },
};

export function PlacesView({ genre }: { genre: 'aktiv' | 'night' | 'well' | 'regen' }) {
  const { data } = useData();
  const [sub, setSub] = useState<string | null>(null);
  const [kids, setKids] = useState(false);
  const base = useMemo(() => {
    const g = genre === 'aktiv' ? AKTIV_GROUPS : genre === 'night' ? ['Ausgehen'] : genre === 'well' ? ['Wellness'] : ['Bei Regen'];
    // echte Fotos zuerst, Kartenausschnitte danach (stabile Sortierung)
    return data.places.filter((p) => g.includes(p.group) && p.img).sort((a, b) => Number(a.map) - Number(b.map));
  }, [data, genre]);
  // Unterfilter: bei Aktivitäten die drei Gruppen, sonst die Arten (Bar, Sauna …) nach Häufigkeit
  const subs = useMemo(() => {
    if (genre === 'aktiv') return AKTIV_GROUPS.map((x) => ({ key: x, n: base.filter((p) => p.group === x).length }));
    if (genre === 'regen') return [];
    const m = new Map<string, number>();
    for (const p of base) m.set(p.cat, (m.get(p.cat) ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]).map(([key, n]) => ({ key, n }));
  }, [base, genre]);
  const list = base.filter((p) => (!sub || (genre === 'aktiv' ? p.group === sub : p.cat === sub)) && (!kids || p.kids));
  const intro = PLACE_INTRO[genre];

  return (
    <FlatList
      data={list}
      keyExtractor={(p) => p.id}
      ListHeaderComponent={
        <View style={{ paddingBottom: 16 }}>
          <Intro title={intro.title} sub={intro.sub} />
          <View style={{ marginTop: 16, gap: 10 }}>
            {subs.length ? (
              <ChipRow>
                <Chip label="Alle" n={base.length} active={!sub} onPress={() => setSub(null)} />
                {subs.map((x) => (
                  <Chip key={x.key} label={x.key} n={x.n} active={sub === x.key} onPress={() => setSub(sub === x.key ? null : x.key)} />
                ))}
              </ChipRow>
            ) : null}
            {genre === 'aktiv' || genre === 'regen' ? (
              <ChipRow>
                <Chip label="Gut mit Kindern" active={kids} onPress={() => setKids(!kids)} />
              </ChipRow>
            ) : null}
          </View>
        </View>
      }
      renderItem={({ item }) => (
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <PlaceCard p={item} />
        </View>
      )}
      ListEmptyComponent={<Empty title="Nichts gefunden" text="Mit diesem Filter gibt es hier gerade keine Einträge." />}
      contentContainerStyle={{ paddingBottom: 24 }}
    />
  );
}

// ---------- Strände ----------
export function BeachesView() {
  const { data } = useData();
  return (
    <FlatList
      data={data.beaches}
      keyExtractor={(b) => b.id}
      ListHeaderComponent={
        <View style={{ paddingBottom: 16 }}>
          <Intro title="Strände" sub="Die zehn schönsten Strände der Insel" />
        </View>
      }
      renderItem={({ item, index }) => (
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <BeachCard b={item} n={index + 1} />
        </View>
      )}
      contentContainerStyle={{ paddingBottom: 24 }}
    />
  );
}

// ---------- Orte: wo am meisten los ist ----------
export function TownsView({ onPick }: { onPick: (town: string) => void }) {
  const { data } = useData();
  const groups = useMemo(() => {
    const m = new Map<string, { n: number; fehmarn: boolean }>();
    for (const e of data.events) {
      const x = m.get(e.town) ?? { n: 0, fehmarn: e.fehmarn };
      x.n++;
      m.set(e.town, x);
    }
    const all = [...m].map(([town, x]) => ({ town, ...x })).sort((a, b) => b.n - a.n);
    return [
      { title: 'Auf Fehmarn', data: all.filter((x) => x.fehmarn) },
      { title: 'Rund um Fehmarn', data: all.filter((x) => !x.fehmarn) },
    ].filter((g) => g.data.length);
  }, [data]);
  const max = Math.max(1, ...groups.flatMap((g) => g.data.map((x) => x.n)));

  return (
    <SectionList
      sections={groups}
      keyExtractor={(x) => x.town}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={<Intro title="Orte" sub="Wo am meisten los ist. Tippe auf einen Ort für seine Events." />}
      renderSectionHeader={({ section }) => (
        <Text style={{ fontFamily: F.display, fontSize: 20, color: C.ink, textTransform: 'uppercase', paddingHorizontal: 16, paddingTop: 22, paddingBottom: 6 }}>
          {section.title}
        </Text>
      )}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => onPick(item.town)}
          accessibilityRole="button"
          accessibilityLabel={`${item.town}, ${item.n} Events`}
          style={({ pressed }) => [{ paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.rule }, pressed && { backgroundColor: C.paper2 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontFamily: F.semi, fontSize: 17, color: C.ink }}>{item.town === 'Fehmarn' ? 'Fehmarn allgemein' : item.town}</Text>
            <Text style={{ fontFamily: F.display, fontSize: 20, color: C.ink }}>{item.n}</Text>
          </View>
          <View style={{ height: 4, backgroundColor: C.paper2, marginTop: 8 }}>
            <View style={{ height: 4, width: `${(item.n / max) * 100}%`, backgroundColor: item.fehmarn ? C.red : C.stone }} />
          </View>
        </Pressable>
      )}
      contentContainerStyle={{ paddingBottom: 24 }}
    />
  );
}
