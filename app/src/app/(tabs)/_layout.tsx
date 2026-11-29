import { Tabs } from 'expo-router';
import { useMemo } from 'react';
import { useData } from '../../lib/data';
import { useFavs } from '../../lib/favs';
import { IconCompass, IconHeart, IconMap, IconToday } from '../../lib/icons';
import { C, F } from '../../lib/theme';

export default function TabLayout() {
  const { ids } = useFavs();
  const { data } = useData();
  // nur Einträge zählen, die es noch gibt (vergangene Termine fallen aus der Merkliste)
  const n = useMemo(() => {
    const all = new Set([...data.events, ...data.places, ...data.beaches].map((x) => x.id));
    return ids.filter((id) => all.has(id)).length;
  }, [ids, data]);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.red,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.rule },
        tabBarLabelStyle: { fontFamily: F.semi, fontSize: 12 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Termine', tabBarIcon: ({ color }) => <IconToday color={String(color)} /> }} />
      <Tabs.Screen name="entdecken" options={{ title: 'Entdecken', tabBarIcon: ({ color }) => <IconCompass color={String(color)} /> }} />
      <Tabs.Screen name="karte" options={{ title: 'Karte', tabBarIcon: ({ color }) => <IconMap color={String(color)} /> }} />
      <Tabs.Screen
        name="merkliste"
        options={{
          title: 'Merkliste',
          tabBarIcon: ({ color }) => <IconHeart color={String(color)} size={24} />,
          tabBarBadge: n ? n : undefined,
          tabBarBadgeStyle: { backgroundColor: C.red, fontFamily: F.semi, fontSize: 11 },
        }}
      />
    </Tabs>
  );
}
