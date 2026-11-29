import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ReactNode } from 'react';
import { Linking, Platform, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconBack, IconExternal, IconRoute, IconShare } from './icons';
import { C, F, R } from './theme';
import { Heart, s } from './ui';

export function openWeb(url?: string | null) {
  if (url) WebBrowser.openBrowserAsync(url, { controlsColor: C.red, toolbarColor: C.paper }).catch(() => Linking.openURL(url));
}

export function openRoute(name: string, lat?: number | null, lon?: number | null, q?: string) {
  const query = encodeURIComponent(q || name);
  const url =
    lat != null && lon != null
      ? Platform.select({ ios: `maps:?q=${encodeURIComponent(name)}&ll=${lat},${lon}`, default: `geo:${lat},${lon}?q=${lat},${lon}(${encodeURIComponent(name)})` })
      : Platform.select({ ios: `maps:?q=${query}`, default: `geo:0,0?q=${query}` });
  Linking.openURL(url!).catch(() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat != null ? `${lat},${lon}` : query}`));
}

export function share(title: string, url?: string | null) {
  const msg = Platform.OS === 'ios' || !url ? title : `${title}\n${url}`;
  Share.share(Platform.OS === 'ios' && url ? { message: msg, url } : { message: msg }).catch(() => {});
}

export function Btn({ label, icon, onPress, primary }: { label: string; icon: 'web' | 'route' | 'share'; onPress: () => void; primary?: boolean }) {
  const I = { web: IconExternal, route: IconRoute, share: IconShare }[icon];
  const col = primary ? C.white : C.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label || { web: 'Website', route: 'Route', share: 'Teilen' }[icon]}
      style={({ pressed }) => [
        { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: R, paddingHorizontal: 16 },
        primary ? { backgroundColor: C.red } : { backgroundColor: C.card, borderWidth: 1, borderColor: C.ink },
        primary ? { flex: 1 } : null,
        pressed && { opacity: 0.8 },
      ]}>
      <I color={col} />
      <Text style={{ fontFamily: F.bold, fontSize: 16, color: col }}>{label}</Text>
    </Pressable>
  );
}

export function DetailShell({ id, photo, alt, credit, children }: { id: string; photo?: string; alt?: string; credit?: string | null; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <View>
          <Image source={photo} style={{ width: '100%', aspectRatio: 4 / 3, backgroundColor: C.paper2 }} contentFit="cover" transition={200} accessibilityLabel={alt} />
          {credit ? (
            <Text style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: 'rgba(3,32,61,0.62)', color: C.onField, fontFamily: F.body, fontSize: 11, paddingHorizontal: 8, paddingVertical: 3 }}>
              {credit.startsWith('Karte') ? credit : `Foto: ${credit}`}
            </Text>
          ) : null}
        </View>
        <View style={{ padding: 16, gap: 14 }}>{children}</View>
      </ScrollView>
      <View style={{ position: 'absolute', top: insets.top + 6, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel="Zurück"
          style={{ width: 40, height: 40, borderRadius: R, backgroundColor: 'rgba(252,253,254,0.94)', alignItems: 'center', justifyContent: 'center' }}>
          <IconBack color={C.ink} />
        </Pressable>
        <Heart id={id} bg="rgba(252,253,254,0.94)" />
      </View>
    </View>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.red }}>{children}</Text>;
}
export function Title({ children }: { children: ReactNode }) {
  return <Text style={[s.h1, { fontSize: 34, lineHeight: 40 }]}>{children}</Text>;
}
export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.rule }}>
      <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.muted, width: 92 }}>{label}</Text>
      <Text style={{ fontFamily: F.medium, fontSize: 15, color: C.ink, flex: 1, lineHeight: 21 }}>{children}</Text>
    </View>
  );
}
