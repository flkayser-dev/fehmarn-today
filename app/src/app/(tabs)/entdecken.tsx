import { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '../../lib/data';
import { C } from '../../lib/theme';
import { BeachCard, Chip, ChipRow, Empty, PlaceCard, s } from '../../lib/ui';

const GROUPS: { key: string; label: string; sub: string }[] = [
  { key: 'Strände', label: 'Strände', sub: 'Die zehn schönsten Strände der Insel' },
  { key: 'Wasser', label: 'Wasser', sub: 'Kiten, Surfen, Segeln, Boot und Angeln' },
  { key: 'Natur & Ausflüge', label: 'Natur & Ausflüge', sub: 'Wandern, Radeln, Tiere und Leuchttürme' },
  { key: 'Sport & Freizeit', label: 'Sport & Freizeit', sub: 'Golf, Klettern, Minigolf und mehr' },
  { key: 'Bei Regen', label: 'Bei Regen', sub: 'Drinnen etwas erleben, auf Fehmarn und in Ostholstein' },
  { key: 'Ausgehen', label: 'Ausgehen', sub: 'Bars, Kneipen, Strandbars und Livemusik' },
  { key: 'Wellness', label: 'Wellness', sub: 'Sauna, Spa, Massage und Bad' },
];

export default function Entdecken() {
  const { data } = useData();
  const insets = useSafeAreaInsets();
  const [g, setG] = useState(GROUPS[0]);
  const [kids, setKids] = useState(false);
  const places = useMemo(
    () => data.places.filter((p) => p.group === g.key && p.img && (!kids || p.kids)),
    [data, g, kids],
  );
  const isBeach = g.key === 'Strände';
  const items: any[] = isBeach ? data.beaches : places;
  const n = (k: string) => (k === 'Strände' ? data.beaches.length : data.places.filter((p) => p.group === k && p.img).length);

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <FlatList
        data={items}
        keyExtractor={(x) => x.id}
        ListHeaderComponent={
          <View style={{ paddingTop: insets.top + 18, paddingBottom: 16 }}>
            <View style={{ paddingHorizontal: 16 }}>
              <Text style={s.h1}>Entdecken</Text>
              <Text style={s.sub}>{g.sub}</Text>
            </View>
            <View style={{ marginTop: 16, gap: 10 }}>
              <ChipRow>
                {GROUPS.map((x) => (
                  <Chip key={x.key} label={x.label} n={n(x.key)} active={x.key === g.key} onPress={() => setG(x)} />
                ))}
              </ChipRow>
              {!isBeach ? (
                <ChipRow>
                  <Chip label="Gut mit Kindern" active={kids} onPress={() => setKids(!kids)} />
                </ChipRow>
              ) : null}
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
            {isBeach ? <BeachCard b={item} n={index + 1} /> : <PlaceCard p={item} />}
          </View>
        )}
        ListEmptyComponent={<Empty title="Nichts gefunden" text="Mit diesem Filter gibt es hier gerade keine Einträge." />}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
}
