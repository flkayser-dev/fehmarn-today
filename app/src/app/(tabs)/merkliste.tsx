import { useMemo } from 'react';
import { SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '../../lib/data';
import { useFavs } from '../../lib/favs';
import { C, F } from '../../lib/theme';
import { BeachCard, Empty, EventRow, PlaceCard, s } from '../../lib/ui';

export default function Merkliste() {
  const { data } = useData();
  const { ids } = useFavs();
  const insets = useSafeAreaInsets();
  const sections = useMemo(() => {
    const ev = data.events.filter((e) => ids.includes(e.id));
    const pl = [...data.beaches.filter((b) => ids.includes(b.id)), ...data.places.filter((p) => ids.includes(p.id))];
    const out: { title: string; data: any[]; kind: 'e' | 'p' }[] = [];
    if (ev.length) out.push({ title: 'Termine', data: ev, kind: 'e' });
    if (pl.length) out.push({ title: 'Orte und Strände', data: pl, kind: 'p' });
    return out;
  }, [data, ids]);

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <SectionList
        sections={sections}
        keyExtractor={(x) => x.id}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={{ paddingTop: insets.top + 18, paddingHorizontal: 16, paddingBottom: 8 }}>
            <Text style={s.h1}>Merkliste</Text>
            <Text style={s.sub}>Bleibt auf deinem Handy gespeichert, ohne Anmeldung.</Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text style={{ fontFamily: F.display, fontSize: 20, color: C.ink, textTransform: 'uppercase', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 8 }}>
            {section.title}
          </Text>
        )}
        renderItem={({ item, section }) =>
          section.kind === 'e' ? (
            <EventRow e={item} showDate />
          ) : (
            <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
              {item.id.startsWith('strand-') ? <BeachCard b={item} n={data.beaches.indexOf(item) + 1} /> : <PlaceCard p={item} />}
            </View>
          )
        }
        ListEmptyComponent={<Empty title="Noch nichts gemerkt" text="Tipp auf das Herz bei einem Termin, Strand oder Ort. Dann findest du ihn hier wieder." />}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
}
