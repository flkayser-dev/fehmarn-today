import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Event, img, Place, Beach, timeLabel, longDate } from './data';
import { useFavs } from './favs';
import { IconCal, IconClock, IconEuro, IconHeart, IconPin, IconSun } from './icons';
import { C, F, R } from './theme';

export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
      <Text style={[s.wm, { color: dark ? C.onField : C.ink }]}>FEHMARN</Text>
      <Text style={[s.wm, { color: C.signal, marginLeft: 6 }]}>TODAY</Text>
    </View>
  );
}

export function Heading({ children, sub, dark }: { children: ReactNode; sub?: string; dark?: boolean }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[s.h1, dark && { color: C.onField }]}>{children}</Text>
      {sub ? <Text style={[s.sub, dark && { color: C.onField2 }]}>{sub}</Text> : null}
    </View>
  );
}

export function Chip({ label, n, active, onPress, dot }: { label: string; n?: number; active: boolean; onPress: () => void; dot?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [s.chip, active && !dot && s.chipOn, dot && { borderColor: active ? C.ink : C.rule, opacity: active ? 1 : 0.55 }, pressed && { opacity: 0.7 }]}>
      {dot ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: dot }} /> : null}
      <Text style={[s.chipT, active && !dot && { color: C.white }]}>{label}</Text>
      {n !== undefined ? <Text style={[s.chipN, active && !dot && { color: C.onField2 }]}>{n}</Text> : null}
    </Pressable>
  );
}

export function ChipRow({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }} style={{ flexGrow: 0 }}>
      {children}
    </ScrollView>
  );
}

export function Heart({ id, color = C.ink, bg }: { id: string; color?: string; bg?: string }) {
  const { has, toggle } = useFavs();
  const on = has(id);
  return (
    <Pressable
      onPress={() => toggle(id)}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={on ? 'Von der Merkliste nehmen' : 'Auf die Merkliste'}
      style={[s.heart, bg ? { backgroundColor: bg } : null]}>
      <IconHeart color={on ? C.red : color} filled={on} />
    </Pressable>
  );
}

export function Meta({ icon, children, dark }: { icon: 'pin' | 'cal' | 'clock' | 'euro' | 'sun'; children: ReactNode; dark?: boolean }) {
  const col = dark ? C.onField2 : C.muted;
  const I = { pin: IconPin, cal: IconCal, clock: IconClock, euro: IconEuro, sun: IconSun }[icon];
  return (
    <View style={s.meta}>
      <I color={col} size={15} />
      <Text style={[s.metaT, { color: col }]} numberOfLines={2}>{children}</Text>
    </View>
  );
}

// Termin als Zeile: Uhrzeit groß links, wie ein Fahrplan
export function EventRow({ e, showDate }: { e: Event; showDate?: boolean }) {
  return (
      <Pressable onPress={() => router.push({ pathname: '/termin/[id]', params: { id: e.id } })} style={({ pressed }) => [s.row, pressed && { backgroundColor: C.paper2 }]}>
        <View style={s.rowTime}>
          {e.time ? <Text style={s.rowHour}>{e.time.split(' ')[0]}</Text> : <Text style={s.rowAll}>GANZ{'\n'}TAGS</Text>}
        </View>
        <Image source={img(e.img)} style={s.rowImg} contentFit="cover" transition={150} accessibilityLabel={e.alt} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.rowTitle} numberOfLines={3}>{e.title}</Text>
          <Text style={s.rowSub} numberOfLines={showDate ? 2 : 1}>
            {showDate ? `${longDate(e.date)} · ` : ''}{e.town}{e.free ? '  ·  Eintritt frei' : ''}
          </Text>
        </View>
        <Heart id={e.id} color={C.stone} />
      </Pressable>
  );
}

export function PlaceCard({ p }: { p: Place }) {
  return (
      <Pressable onPress={() => router.push({ pathname: '/ort/[id]', params: { id: p.id } })} style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }]}>
        <View>
          <Image source={img(p.img)} style={s.cardImg} contentFit="cover" transition={150} accessibilityLabel={p.name} />
          <Text style={s.cardCat}>{p.cat}</Text>
          <View style={{ position: 'absolute', right: 8, top: 8 }}>
            <Heart id={p.id} bg="rgba(252,253,254,0.92)" />
          </View>
        </View>
        <View style={{ padding: 14, gap: 6 }}>
          <Text style={s.cardTitle} numberOfLines={2}>{p.name}</Text>
          <Meta icon="pin">{p.town}</Meta>
          {p.price ? <Meta icon="euro">{p.price}</Meta> : p.season ? <Meta icon="sun">{p.season}</Meta> : null}
        </View>
      </Pressable>
  );
}

export function BeachCard({ b, n }: { b: Beach; n: number }) {
  return (
      <Pressable onPress={() => router.push({ pathname: '/ort/[id]', params: { id: b.id } })} style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }]}>
        <View>
          <Image source={img(b.img)} style={s.cardImg} contentFit="cover" transition={150} accessibilityLabel={b.name} />
          <Text style={s.beachNum}>{n}</Text>
          <View style={{ position: 'absolute', right: 8, top: 8 }}>
            <Heart id={b.id} bg="rgba(252,253,254,0.92)" />
          </View>
        </View>
        <View style={{ padding: 14, gap: 6 }}>
          <Text style={s.cardTitle}>{b.name}</Text>
          <Text style={s.body} numberOfLines={2}>{b.text}</Text>
          <Text style={s.tags}>{b.side}küste · {b.tags.slice(0, 3).join(', ')}</Text>
        </View>
      </Pressable>
  );
}

export function Empty({ title, text, back }: { title: string; text: string; back?: boolean }) {
  return (
    <View style={{ paddingVertical: 48, paddingHorizontal: 24 }}>
      {back ? (
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button" style={{ marginTop: 24, marginBottom: 24 }}>
          <Text style={{ fontFamily: F.semi, fontSize: 16, color: C.red }}>Zurück</Text>
        </Pressable>
      ) : null}
      <Text style={[s.h2, { marginBottom: 8 }]}>{title}</Text>
      <Text style={s.body}>{text}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  wm: { fontFamily: F.display, fontSize: 26, letterSpacing: 0.5 },
  h1: { fontFamily: F.display, fontSize: 40, lineHeight: 46, color: C.ink, textTransform: 'uppercase' },
  h2: { fontFamily: F.display, fontSize: 26, lineHeight: 31, color: C.ink, textTransform: 'uppercase' },
  sub: { fontFamily: F.medium, fontSize: 16, color: C.muted, marginTop: 2 },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.ink2 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 38, borderRadius: R, borderWidth: 1, borderColor: C.rule, backgroundColor: C.card },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipT: { fontFamily: F.semi, fontSize: 15, color: C.ink },
  chipN: { fontFamily: F.medium, fontSize: 13, color: C.muted },
  heart: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: R },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaT: { fontFamily: F.medium, fontSize: 14, flexShrink: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: C.rule },
  rowTime: { width: 54 },
  rowHour: { fontFamily: F.display, fontSize: 22, color: C.ink },
  rowAll: { fontFamily: F.display, fontSize: 15, lineHeight: 17, color: C.stoneInk },
  rowImg: { width: 58, height: 58, borderRadius: R, backgroundColor: C.paper2 },
  rowTitle: { fontFamily: F.semi, fontSize: 16, lineHeight: 21, color: C.ink },
  rowSub: { fontFamily: F.body, fontSize: 14, color: C.muted, marginTop: 3 },
  card: { backgroundColor: C.card, borderRadius: R, borderWidth: 1, borderColor: C.rule, overflow: 'hidden' },
  cardImg: { width: '100%', aspectRatio: 3 / 2, backgroundColor: C.paper2 },
  cardCat: { position: 'absolute', left: 0, bottom: 0, backgroundColor: C.ink, color: C.onField, fontFamily: F.semi, fontSize: 13, paddingHorizontal: 10, paddingVertical: 5 },
  cardTitle: { fontFamily: F.bold, fontSize: 18, lineHeight: 23, color: C.ink },
  beachNum: { position: 'absolute', left: 0, bottom: 0, backgroundColor: C.red, color: C.white, fontFamily: F.display, fontSize: 22, paddingHorizontal: 12, paddingVertical: 2 },
  tags: { fontFamily: F.medium, fontSize: 13, color: C.stoneInk },
});
