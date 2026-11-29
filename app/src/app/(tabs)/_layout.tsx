import { Tabs } from 'expo-router';
import { useFavs } from '../../lib/favs';
import { IconCompass, IconHeart, IconMap, IconToday } from '../../lib/icons';
import { C, F } from '../../lib/theme';

export default function TabLayout() {
  const { ids } = useFavs();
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
          tabBarBadge: ids.length ? ids.length : undefined,
          tabBarBadgeStyle: { backgroundColor: C.red, fontFamily: F.semi, fontSize: 11 },
        }}
      />
    </Tabs>
  );
}
