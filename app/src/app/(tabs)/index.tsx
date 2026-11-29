import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { longDate, parseIso, todayIso, useData, WD } from '../../lib/data';
import { IconInfo } from '../../lib/icons';
import { C, F } from '../../lib/theme';
import { Chip, ChipRow, Empty, EventRow, s, Wordmark } from '../../lib/ui';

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
  const sat = todayIso(dow === 0 ? -1 : toSat);
  const sun = todayIso(dow === 0 ? 0 : toSat + 1);
  out.splice(3, 0, { key: 'we', label: 'Wochenende', from: sat, to: sun });
  out.push({ key: 'all', label: 'Alle', from: '0000', to: '9999' });
  return out;
}

export default function Termine() {
  const { data, refreshing, refresh, offline, today } = useData();
  const insets = useSafeAreaInsets();
  const DAYS = useMemo(days, [today]);
  const [dayKey, setDayKey] = useState(DAYS[0].key);
  const day = DAYS.find((d) => d.key === dayKey) ?? DAYS[0];
  const setDay = (d: Day) => setDayKey(d.key);
  const [where, setWhere] = useState<'alle' | 'fehmarn' | 'rund'>('alle');
  const [cat, setCat] = useState<string | null>(null);

  const inDay = useMemo(() => data.events.filter((e) => e.date >= day.from && e.date <= day.to), [data, day]);
  const list = useMemo(
    () => inDay.filter((e) => (where === 'alle' ? true : where === 'fehmarn' ? e.fehmarn : !e.fehmarn)).filter((e) => !cat || e.cat === cat),
    [inDay, where, cat],
  );
  const sections = useMemo(() => {
    const by = new Map<string, typeof list>();
    for (const e of list) by.set(e.date, [...(by.get(e.date) ?? []), e]);
    return [...by].map(([date, items]) => ({ title: date, data: items }));
  }, [list]);
  const count = (d: Day) => data.events.filter((e) => e.date >= d.from && e.date <= d.to).length;
  const single = day.from === day.to;

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <SectionList
        sections={sections}
        keyExtractor={(e) => e.id}
        stickySectionHeadersEnabled={!single}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.red} />}
        ListHeaderComponent={
          <View style={{ paddingTop: insets.top + 8, backgroundColor: C.paper }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 }}>
              <Wordmark />
              <Pressable onPress={() => router.push('/info')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Info und Impressum">
                <IconInfo color={C.ink} />
              </Pressable>
            </View>
            <View style={{ paddingHorizontal: 16, marginTop: 22 }}>
              <Text style={s.h1}>{single && !['Heute', 'Morgen', 'Übermorgen'].includes(day.label) ? WD[parseIso(day.from).getDay()] : day.label}</Text>
              <Text style={s.sub}>
                {single ? longDate(day.from) : day.key === 'we' ? `${longDate(day.from)} und ${longDate(day.to).split(',')[0]}` : 'Alle kommenden Termine'}
                {`  ·  ${list.length} ${list.length === 1 ? 'Termin' : 'Termine'}`}
              </Text>
            </View>
            <View style={{ marginTop: 16, gap: 10 }}>
              <ChipRow>
                {DAYS.map((d) => (
                  <Chip key={d.key} label={d.label} n={count(d)} active={d.key === day.key} onPress={() => setDay(d)} />
                ))}
              </ChipRow>
              <ChipRow>
                <Chip label="Überall" active={where === 'alle'} onPress={() => setWhere('alle')} />
                <Chip label="Auf Fehmarn" active={where === 'fehmarn'} onPress={() => setWhere('fehmarn')} />
                <Chip label="Rund um Fehmarn" active={where === 'rund'} onPress={() => setWhere('rund')} />
                <View style={{ width: 1, backgroundColor: C.rule, marginHorizontal: 4 }} />
                {CATS.map((c) => (
                  <Chip key={c} label={c} active={cat === c} onPress={() => setCat(cat === c ? null : c)} />
                ))}
              </ChipRow>
            </View>
            {offline && data.generated.slice(0, 10) < todayIso(-1) ? <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.muted, paddingHorizontal: 16, marginTop: 10 }}>Offline: Du siehst den zuletzt geladenen Stand.</Text> : null}
            <View style={{ height: 12 }} />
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
            text={cat || where !== 'alle' ? 'Probier einen anderen Filter oder einen anderen Tag.' : 'Schau morgen wieder rein, die Termine werden jeden Tag aktualisiert.'}
          />
        }
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
}
