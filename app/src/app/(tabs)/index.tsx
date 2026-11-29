import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, ScrollViewInstance, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconInfo } from '../../lib/icons';
import { C, F } from '../../lib/theme';
import { Wordmark } from '../../lib/ui';
import { BeachesView, EventsView, Genre, GENRES, PlacesView, TownsView } from '../../lib/views';

// Startseite: oben die Bereiche wie auf fehmarntoday.de, darunter der gewählte Bereich
export default function Start() {
  const insets = useSafeAreaInsets();
  const [genre, setGenre] = useState<Genre>('events');
  const [town, setTown] = useState<string | null>(null);
  const bar = useRef<ScrollViewInstance>(null);
  const pos = useRef<Record<string, number>>({});
  // gewählten Bereich in der Leiste sichtbar halten (z. B. nach Orte → Events)
  useEffect(() => {
    bar.current?.scrollTo({ x: Math.max(0, (pos.current[genre] ?? 0) - 40), animated: true });
  }, [genre]);

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <View style={{ paddingTop: insets.top + 6, backgroundColor: C.paper, borderBottomWidth: 1, borderBottomColor: C.rule }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 }}>
          <Wordmark />
          <Pressable onPress={() => router.push('/info')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Info und Impressum">
            <IconInfo color={C.ink} />
          </Pressable>
        </View>
        <ScrollView ref={bar} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10, marginTop: 10 }} accessibilityRole="tablist">
          {GENRES.map((g) => {
            const on = g.key === genre;
            return (
              <Pressable
                key={g.key}
                onLayout={(ev) => (pos.current[g.key] = ev.nativeEvent.layout.x)}
                onPress={() => {
                  setGenre(g.key);
                  if (g.key !== 'events') setTown(null);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={{ paddingHorizontal: 7, paddingTop: 6 }}>
                <Text style={{ fontFamily: F.display, fontSize: 19, letterSpacing: 0.2, textTransform: 'uppercase', color: on ? C.ink : C.muted }}>{g.label}</Text>
                <View style={{ height: 3, marginTop: 7, backgroundColor: on ? C.red : 'transparent' }} />
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <View style={{ flex: 1 }}>
        {genre === 'events' ? (
          <EventsView town={town} setTown={setTown} />
        ) : genre === 'strand' ? (
          <BeachesView />
        ) : genre === 'orte' ? (
          <TownsView
            onPick={(t) => {
              setTown(t);
              setGenre('events');
            }}
          />
        ) : (
          <PlacesView key={genre} genre={genre} />
        )}
      </View>
    </View>
  );
}
