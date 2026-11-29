import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { img, useData } from '../../lib/data';
import { C, F, R } from '../../lib/theme';
import { openRoute } from '../../lib/detail';
import { Chip, ChipRow, s } from '../../lib/ui';

type Pin = { id: string; name: string; sub: string; lat: number; lon: number; img?: string; color: string; layer: string };
const LAYERS = [
  { key: 'strand', label: 'Strände', color: C.red },
  { key: 'Ausgehen', label: 'Ausgehen', color: C.ink },
  { key: 'Wellness', label: 'Wellness', color: C.stoneInk },
  { key: 'aktiv', label: 'Aktiv', color: '#2E7D5B' },
];

export default function Karte() {
  const { data } = useData();
  const insets = useSafeAreaInsets();
  const [on, setOn] = useState<string[]>(LAYERS.map((l) => l.key));
  const [sel, setSel] = useState<Pin | null>(null);

  const pins = useMemo<Pin[]>(() => {
    const out: Pin[] = data.beaches.map((b) => ({ id: b.id, name: b.name, sub: `${b.side}küste`, lat: b.lat, lon: b.lon, img: img(b.img), color: C.red, layer: 'strand' }));
    for (const p of data.places) {
      if (p.lat == null || p.lon == null) continue;
      const layer = p.group === 'Ausgehen' || p.group === 'Wellness' ? p.group : 'aktiv';
      const color = LAYERS.find((l) => l.key === layer)!.color;
      out.push({ id: p.id, name: p.name, sub: `${p.cat} · ${p.town}`, lat: p.lat, lon: p.lon, img: img(p.img), color, layer });
    }
    return out;
  }, [data]);
  const visible = pins.filter((p) => on.includes(p.layer));
  const chips = (
    <ChipRow>
      {LAYERS.map((l) => (
        <Chip
          key={l.key}
          label={l.label}
          dot={l.color}
          n={pins.filter((p) => p.layer === l.key).length}
          active={on.includes(l.key)}
          onPress={() => setOn(on.includes(l.key) ? on.filter((x) => x !== l.key) : [...on, l.key])}
        />
      ))}
    </ChipRow>
  );

  // Android: Google Maps braucht einen API-Schlüssel. Bis er da ist, Liste mit Route in die Karten-App.
  if (Platform.OS !== 'ios') {
    return (
      <FlatList
        style={{ flex: 1, backgroundColor: C.paper }}
        data={visible}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={
          <View style={{ paddingTop: insets.top + 18, paddingBottom: 12 }}>
            <View style={{ paddingHorizontal: 16, marginBottom: 14 }}>
              <Text style={s.h1}>Karte</Text>
              <Text style={s.sub}>Tippe auf Route, dann öffnet sich deine Karten-App.</Text>
            </View>
            {chips}
          </View>
        }
        renderItem={({ item: p }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/ort/[id]', params: { id: p.id } })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.rule }}>
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: p.color }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 16, color: C.ink }} numberOfLines={1}>{p.name}</Text>
              <Text style={{ fontFamily: F.body, fontSize: 14, color: C.muted }} numberOfLines={1}>{p.sub}</Text>
            </View>
            <Pressable onPress={() => openRoute(p.name, p.lat, p.lon)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Route zu ${p.name}`}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.red }}>Route</Text>
            </Pressable>
          </Pressable>
        )}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{ latitude: 54.43, longitude: 11.13, latitudeDelta: 0.26, longitudeDelta: 0.34 }}
        showsUserLocation={false}
        onPress={() => setSel(null)}>
        {visible.map((p) => (
          <Marker
            key={p.id}
            coordinate={{ latitude: p.lat, longitude: p.lon }}
            pinColor={p.color}
            onPress={(ev) => {
              ev.stopPropagation();
              setSel(p);
            }}
          />
        ))}
      </MapView>
      <View style={{ position: 'absolute', top: insets.top + 10, left: 0, right: 0 }}>
        {chips}
      </View>
      {sel && on.includes(sel.layer) ? (
        <Pressable
          onPress={() => router.push({ pathname: '/ort/[id]', params: { id: sel.id } })}
          style={{ position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: C.card, borderRadius: R, borderWidth: 1, borderColor: C.rule, flexDirection: 'row', overflow: 'hidden' }}>
          <Image source={sel.img} style={{ width: 104, height: 92, backgroundColor: C.paper2 }} contentFit="cover" />
          <View style={{ flex: 1, padding: 12, justifyContent: 'center' }}>
            <Text style={[s.cardTitle, { fontSize: 17 }]} numberOfLines={2}>{sel.name}</Text>
            <Text style={{ fontFamily: F.medium, fontSize: 14, color: C.muted, marginTop: 2 }} numberOfLines={1}>{sel.sub}</Text>
            <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.red, marginTop: 6 }}>Details ansehen</Text>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}
